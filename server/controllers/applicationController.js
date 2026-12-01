
const Application = require("../models/application");
const Job = require("../models/job");
const CompanyProfile = require("../models/companyProfile");
const User = require("../models/user");
const Notification = require("../models/notification");
const cloudinary = require("../config/cloudinary");

const { sendEmail } = require("../services/emailService");
const emailTemplates = require("../services/emailTemplates");

// --------------------------------------------------
// Helper 1: Create in-app notification
// --------------------------------------------------

const createNotification = async (notificationData) => {
  try {
    await Notification.create(notificationData);
  } catch (error) {
    console.error("Notification creation failed:", error.message);
  }
};

// --------------------------------------------------
// Helper 2: Send email safely
// --------------------------------------------------

const sendNotificationEmail = async (emailData) => {
  try {
    const result = await sendEmail(emailData);

    if (!result.success) {
      console.error("Notification email failed:", result.error);
    }
  } catch (error) {
    console.error("Email notification error:", error.message);
  }
};

// --------------------------------------------------
// 1. Employee applies for a job
// --------------------------------------------------

exports.applyForJob = async (req, res) => {
  let uploadedPublicId = null;

  try {
    const { coverLetter } = req.body;

    // Validate resume
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF resume for this job.",
      });
    }

    // Validate job and application deadline
    const job = await Job.findOne({
      _id: req.params.jobId,
      status: "active",
      applicationDeadline: { $gte: new Date() },
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or application deadline has passed.",
      });
    }

    // Verify company approval
    const company = await CompanyProfile.findOne({
      _id: job.company,
      verificationStatus: "approved",
    });

    if (!company) {
      return res.status(403).json({
        success: false,
        message: "This company's jobs are currently unavailable.",
      });
    }

    // Prevent duplicate applications
    const existingApplication = await Application.findOne({
      job: job._id,
      employee: req.user.id,
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job.",
      });
    }

    // Upload job-specific resume to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "careerconnect/job-applications",
          resource_type: "raw",
          type: "authenticated",
          public_id: `${req.user.id}-${job._id}-${Date.now()}.pdf`,
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        }
      );

      stream.end(req.file.buffer);
    });

    uploadedPublicId = uploadResult.public_id;

    // Create application in MongoDB
    const application = await Application.create({
      job: job._id,
      employee: req.user.id,
      company: company._id,
      coverLetter: coverLetter || "",
      jobResume: {
        publicId: uploadResult.public_id,
        originalName: req.file.originalname,
      },
    });

    // Get employee details for email
    const employee = await User.findById(req.user.id).select(
      "name email"
    );

    // ----------------------------------------------
    // Notify employer in the application portal
    // ----------------------------------------------

    await createNotification({
      recipient: job.employer,
      sender: req.user.id,
      type: "new_application",
      title: "New Job Application",
      message: `${employee?.name || "A candidate"} has applied for your job: ${job.title}`,
      link: `/employer/jobs/${job._id}/applicants`,
      relatedJob: job._id,
      relatedApplication: application._id,
    });

    // ----------------------------------------------
    // Send email to employer
    // ----------------------------------------------

    try {
      const employer = await User.findById(job.employer).select(
        "name email"
      );

      if (employer?.email) {
        const email = emailTemplates.newApplication({
          employerName: employer.name || "Employer",
          employeeName: employee?.name || "A candidate",
          jobTitle: job.title,
          companyName: company.companyName,
        });

        await sendNotificationEmail({
          to: employer.email,
          ...email,
        });
      }
    } catch (emailError) {
      console.error(
        "Employer application email error:",
        emailError.message
      );
    }

    return res.status(201).json({
      success: true,
      message: "Application submitted successfully!",
      application,
    });
  } catch (error) {
    // Clean up uploaded resume if application creation fails
    if (uploadedPublicId) {
      try {
        await cloudinary.uploader.destroy(uploadedPublicId, {
          resource_type: "raw",
          type: "authenticated",
        });
      } catch (cleanupError) {
        console.error(
          "Resume cleanup failed:",
          cleanupError.message
        );
      }
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job.",
      });
    }

    console.error("Apply for job error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit application. Please try again.",
    });
  }
};

// --------------------------------------------------
// 2. Employee views their own applications
// --------------------------------------------------

exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      employee: req.user.id,
    })
      .populate({
        path: "job",
        select:
          "title location jobType salaryMin salaryMax status applicationDeadline",
        populate: {
          path: "company",
          select: "companyName logo location verificationStatus",
        },
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get my applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your applications.",
    });
  }
};

// --------------------------------------------------
// 3. Employer views applicants for their own job
// --------------------------------------------------


exports.getJobApplications = async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.jobId,
      employer: req.user.id,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you do not own this job.",
      });
    }

    // Block applicant details for suspended jobs
    if (job.status === "suspended") {
      return res.status(403).json({
        success: false,
        code: "JOB_SUSPENDED",
        message:
          "This job has been suspended by CareerConnect Admin. Applicant details and resumes are unavailable.",
      });
    }

    const applications = await Application.find({
      job: job._id,
    })
      .populate("employee", "name email")
      .populate("job", "title location jobType")
      .sort({ createdAt: -1 });

    const applicationsWithResume = applications.map((application) => {
      const item = application.toObject();

      if (item.jobResume?.publicId) {
        try {
          item.jobResume.downloadUrl =
            cloudinary.utils.private_download_url(
              item.jobResume.publicId,
              "pdf",
              {
                resource_type: "raw",
                type: "authenticated",
                expires_at: Math.floor(Date.now() / 1000) + 300,
                attachment: true,
              }
            );
        } catch (urlError) {
          console.error(
            "Resume download URL generation failed:",
            urlError.message
          );

          item.jobResume.downloadUrl = null;
        }
      }

      return item;
    });

    return res.status(200).json({
      success: true,
      total: applicationsWithResume.length,
      applications: applicationsWithResume,
    });
  } catch (error) {
    console.error("Get job applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch job applications.",
    });
  }
};

// --------------------------------------------------
// 4. Employer updates application status
// --------------------------------------------------

exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status, interviewDate, employerNote } = req.body;

    const allowedStatuses = [
      "shortlisted",
      "interview",
      "hired",
      "rejected",
    ];

    // Validate status
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status.",
      });
    }

    if (status === "interview" && !interviewDate) {
      return res.status(400).json({
        success: false,
        message: "Please provide an interview date.",
      });
    }

    // Find application
    const application = await Application.findById(
      req.params.applicationId
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    // Save previous values to detect changes
    const previousStatus = application.status;
    const previousInterviewDate = application.interviewDate;

    // Verify employer owns this job
    const job = await Job.findOne({
      _id: application.job,
      employer: req.user.id,
    });

    if (!job) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this application.",
      });
    }

if (job.status === "suspended") {
  return res.status(403).json({
    success: false,
    code: "JOB_SUSPENDED",
    message:
      "This job has been suspended. Application status can no longer be changed.",
  });
}


    // Validate interview date
    if (status === "interview") {
      const date = new Date(interviewDate);

      if (Number.isNaN(date.getTime()) || date <= new Date()) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid future interview date.",
        });
      }

      application.interviewDate = date;
    } else {
      application.interviewDate = null;
    }

    // Update status and employer note
    application.status = status;

    if (employerNote !== undefined) {
      application.employerNote = employerNote;
    }

    await application.save();

    // Detect actual changes
    const statusChanged = previousStatus !== status;

    const interviewDateChanged =
      status === "interview" &&
      new Date(previousInterviewDate || 0).getTime() !==
        new Date(application.interviewDate || 0).getTime();

    // Send notifications only when status/date changes
    if (statusChanged || interviewDateChanged) {
      const notificationDetails = {
        recipient: application.employee,
        sender: req.user.id,
        relatedJob: application.job,
        relatedApplication: application._id,
        link: "/employee/applications",
      };

      // --------------------------------------------
      // In-app notification
      // --------------------------------------------

      if (status === "shortlisted") {
        await createNotification({
          ...notificationDetails,
          type: "application_shortlisted",
          title: "Application Shortlisted!",
          message: `Congratulations! Your application for ${job.title} has been shortlisted.`,
        });
      } else if (status === "interview") {
        const formattedDate = new Date(
          application.interviewDate
        ).toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
          timeZone: "Asia/Kolkata",
        });

        await createNotification({
          ...notificationDetails,
          type: "interview_scheduled",
          title: "Interview Scheduled",
          message: `Your interview for ${job.title} is scheduled on ${formattedDate}.`,
        });
      } else if (status === "hired") {
        await createNotification({
          ...notificationDetails,
          type: "application_hired",
          title: "Congratulations! You are Hired",
          message: `Great news! You have been selected for ${job.title}.`,
        });
      } else if (status === "rejected") {
        await createNotification({
          ...notificationDetails,
          type: "application_rejected",
          title: "Application Status Updated",
          message: `Your application for ${job.title} was not selected this time.`,
        });
      }

      // --------------------------------------------
      // Email notification to employee
      // --------------------------------------------

      try {
        const employee = await User.findById(
          application.employee
        ).select("name email");

        const company = await CompanyProfile.findById(
          application.company
        ).select("companyName");

        if (employee?.email) {
          const formattedInterviewDate =
            status === "interview" && application.interviewDate
              ? new Date(application.interviewDate).toLocaleString(
                  "en-IN",
                  {
                    dateStyle: "full",
                    timeStyle: "short",
                    timeZone: "Asia/Kolkata",
                  }
                )
              : "";

          const employer = await User.findById(job.employer)
  .select("name email");

console.log("Employer ID:", job.employer);
console.log("Employer email fetched:", employer?.email);

if (employer?.email) {
  const email = emailTemplates.newApplication({
    employerName: employer.name || "Employer",
    employeeName: employee?.name || "A candidate",
    jobTitle: job.title,
    companyName: company.companyName,
  });

  await sendNotificationEmail({
    to: employer.email,
    ...email,
  });
} else {
  console.error("Employer email not found for job:", job._id);
}
          const email = emailTemplates.applicationStatus({
            employeeName: employee.name || "Candidate",
            jobTitle: job.title,
            companyName: company?.companyName || "CareerConnect",
            status,
            interviewDate: formattedInterviewDate,
          });

          await sendNotificationEmail({
            to: employee.email,
            ...email,
          });
        }
      } catch (emailError) {
        console.error(
          "Employee status email error:",
          emailError.message
        );
      }
    }

    return res.status(200).json({
      success: true,
      message: "Application status updated successfully.",
      application,
    });
  } catch (error) {
    console.error("Update application status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update application status.",
    });
  }
};
