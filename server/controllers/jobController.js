const User = require("../models/user");
const Job = require("../models/job");
const CompanyProfile = require("../models/companyProfile");

// Helper: check whether employer's company is approved
const getApprovedCompany = async (userId) => {
  return CompanyProfile.findOne({
    user: userId,
    verificationStatus: "approved",
  });
};

// 1. Create a job
exports.createJob = async (req, res) => {
  try {
    const company = await getApprovedCompany(req.user.id);

    if (!company) {
      return res.status(403).json({
        success: false,
        message: "Your company must be approved before posting jobs.",
      });
    }

    const {
      title,
      description,
      category,
      location,
      jobType,
      salaryMin,
      salaryMax,
      experience,
      skills,
      applicationDeadline,
    } = req.body;

    if (
      !title?.trim() ||
      !description?.trim() ||
      !category?.trim() ||
      !location?.trim() ||
      !jobType ||
      !experience?.trim() ||
      !applicationDeadline
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required job details.",
      });
    }

    if (
      salaryMin != null &&
      salaryMax != null &&
      Number(salaryMin) > Number(salaryMax)
    ) {
      return res.status(400).json({
        success: false,
        message: "Minimum salary cannot exceed maximum salary.",
      });
    }

    const job = await Job.create({
      employer: req.user.id,
      company: company._id,
      title,
      description,
      category,
      location,
      jobType,
      salaryMin: salaryMin === "" ? null : salaryMin,
      salaryMax: salaryMax === "" ? null : salaryMax,
      experience,
      skills: Array.isArray(skills) ? skills : [],
      applicationDeadline,
      status: "active",
    });

    res.status(201).json({
      success: true,
      message: "Job published successfully!",
      job,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. Get all active jobs for employees

// 2. Get active and suspended jobs for employees
exports.getPublicJobs = async (req, res) => {
  try {
    const {
      search,
      location,
      jobType,
      experience,
      category,
      page = 1,
      limit = 10,
    } = req.query;

    const approvedCompanies = await CompanyProfile.find({
      verificationStatus: "approved",
    }).distinct("_id");

    const filter = {
      company: { $in: approvedCompanies },

      // Show suspended jobs even if deadline has expired.
      // Active jobs must have a valid application deadline.
      $and: [
        {
          $or: [
            { status: "suspended" },
            {
              status: "active",
              applicationDeadline: { $gte: new Date() },
            },
          ],
        },
      ],
    };

    // Search filter
    if (search) {
      filter.$and.push({
        $or: [
          { title: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
          { category: { $regex: search, $options: "i" } },
          { skills: { $regex: search, $options: "i" } },
        ],
      });
    }

    if (location) {
      filter.location = { $regex: location, $options: "i" };
    }

    if (jobType) {
      filter.jobType = jobType;
    }

    if (experience) {
      filter.experience = { $regex: experience, $options: "i" };
    }

    if (category) {
      filter.category = { $regex: category, $options: "i" };
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(50, Math.max(1, Number(limit) || 10));

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .populate("company", "companyName logo location industry")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * pageLimit)
        .limit(pageLimit),

      Job.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      total,
      page: currentPage,
      totalPages: Math.ceil(total / pageLimit),
      jobs,
    });
  } catch (error) {
    console.error("Get public jobs error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. Get one public job

// 3. Get one public job (active or suspended)
exports.getPublicJobById = async (req, res) => {
  try {
    const approvedCompanies = await CompanyProfile.find({
      verificationStatus: "approved",
    }).distinct("_id");

    const job = await Job.findOne({
      _id: req.params.id,
      company: { $in: approvedCompanies },

      $or: [
        { status: "suspended" },
        {
          status: "active",
          applicationDeadline: { $gte: new Date() },
        },
      ],
    }).populate(
      "company",
      "companyName logo location industry description website"
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or no longer available.",
      });
    }

    res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    console.error("Get public job error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 4. Get jobs posted by the logged-in employer
exports.getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({
      employer: req.user.id,
    })
      .populate("company", "companyName logo")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: jobs.length,
      jobs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 5. Update an employer's own job
exports.updateJob = async (req, res) => {
  try {
    const company = await getApprovedCompany(req.user.id);

    if (!company) {
      return res.status(403).json({
        success: false,
        message: "Only approved companies can update jobs.",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "location",
      "jobType",
      "salaryMin",
      "salaryMax",
      "experience",
      "skills",
      "applicationDeadline",
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (
      updateData.salaryMin != null &&
      updateData.salaryMax != null &&
      Number(updateData.salaryMin) > Number(updateData.salaryMax)
    ) {
      return res.status(400).json({
        success: false,
        message: "Minimum salary cannot exceed maximum salary.",
      });
    }

    const job = await Job.findOneAndUpdate(
      {
        _id: req.params.id,
        employer: req.user.id,
        company: company._id,
      },
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you do not own this job.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Job updated successfully.",
      job,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 6. Close an employer's own job (soft delete)
exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findOneAndUpdate(
      {
        _id: req.params.id,
        employer: req.user.id,
      },
      { $set: { status: "closed" } },
      { new: true }
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you do not own this job.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Job closed successfully. Existing applications are preserved.",
      job,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// 7. Save a job
exports.saveJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    const approvedCompanies = await CompanyProfile.find({
      verificationStatus: "approved",
    }).distinct("_id");
    // Lightweight homepage jobs query
if (req.query.homepage === "true") {
  const jobs = await Job.find({
    company: { $in: approvedCompanies },
    status: "active",
    applicationDeadline: { $gte: new Date() },
  })
    .select(
      "title company location jobType experience description skills createdAt"
    )
    .populate("company", "companyName logo")
    .sort({ createdAt: -1 })
    .limit(3)
    .lean();

  return res.status(200).json({
    success: true,
    total: jobs.length,
    jobs,
  });
}
    const job = await Job.findOne({
      _id: jobId,
      status: "active",
      company: { $in: approvedCompanies },
      applicationDeadline: { $gte: new Date() },
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or no longer available.",
      });
    }

    await User.findByIdAndUpdate(
      req.user.id,
      {
        $addToSet: { savedJobs: job._id },
      }
    );

    res.status(200).json({
      success: true,
      message: "Job saved successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 8. Remove a saved job
exports.removeSavedJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    await User.findByIdAndUpdate(
      req.user.id,
      {
        $pull: { savedJobs: jobId },
      }
    );

    res.status(200).json({
      success: true,
      message: "Job removed from saved jobs.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 9. Get all saved jobs
exports.getSavedJobs = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate({
        path: "savedJobs",
        populate: {
          path: "company",
          select: "companyName logo location industry",
        },
      });

    const jobs = (user?.savedJobs || []).filter(Boolean);

    res.status(200).json({
      success: true,
      total: jobs.length,
      jobs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};