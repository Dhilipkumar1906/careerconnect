
const mongoose = require("mongoose");

const User = require("../models/user");
const CompanyProfile = require("../models/companyProfile");
const Job = require("../models/job");
const Application = require("../models/application");

// ==========================================
// ADMIN DASHBOARD STATISTICS
// GET /api/admin/dashboard
// ==========================================

exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalEmployees,
      totalEmployers,
      totalCompanies,
      pendingCompanies,
      approvedCompanies,
      rejectedCompanies,
      totalJobs,
      activeJobs,
      closedJobs,
      suspendedJobs,
      totalApplications,
      hiredCandidates,
      shortlistedCandidates,
      interviewCandidates,
      recentUsers,
      pendingCompanyList,
    ] = await Promise.all([
      User.countDocuments({ role: "employee" }),

      User.countDocuments({ role: "employer" }),

      CompanyProfile.countDocuments(),

      CompanyProfile.countDocuments({
        verificationStatus: "pending",
      }),

      CompanyProfile.countDocuments({
        verificationStatus: "approved",
      }),

      CompanyProfile.countDocuments({
        verificationStatus: "rejected",
      }),

      Job.countDocuments(),

      Job.countDocuments({ status: "active" }),

      Job.countDocuments({ status: "closed" }),

      Job.countDocuments({ status: "suspended" }),

      Application.countDocuments(),

      Application.countDocuments({ status: "hired" }),

      Application.countDocuments({ status: "shortlisted" }),

      Application.countDocuments({ status: "interview" }),

      User.find({
        role: { $in: ["employee", "employer"] },
      })
        .select("name email role isActive createdAt")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),

      CompanyProfile.find({
        verificationStatus: "pending",
      })
        .populate("user", "name email isActive")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      message: "Admin dashboard data fetched successfully",

      stats: {
        totalEmployees,
        totalEmployers,

        totalCompanies,
        pendingCompanies,
        approvedCompanies,
        rejectedCompanies,

        totalJobs,
        activeJobs,
        closedJobs,
        suspendedJobs,

        totalApplications,
        hiredCandidates,
        shortlistedCandidates,
        interviewCandidates,
      },

      recentUsers,
      pendingCompanyList,
    });
  } catch (error) {
    console.error("Admin Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch admin dashboard data",
    });
  }
};

// ==========================================
// GET ALL COMPANIES
// GET /api/admin/companies
// ==========================================

exports.getCompanies = async (req, res) => {
  try {
    const { status } = req.query;

    const filter = {};

    if (status) {
      const allowedStatuses = ["pending", "approved", "rejected"];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid verification status",
        });
      }

      filter.verificationStatus = status;
    }

    const companies = await CompanyProfile.find(filter)
      .populate("user", "name email isActive")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: companies.length,
      companies,
    });
  } catch (error) {
    console.error("Get Companies Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// APPROVE OR REJECT COMPANY
// PATCH /api/admin/companies/:id/verification
// ==========================================

exports.updateCompanyVerification = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, rejectionReason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid company ID",
      });
    }

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved or rejected",
      });
    }

    if (
      status === "rejected" &&
      !rejectionReason?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Rejection reason is required",
      });
    }

    const company = await CompanyProfile.findById(id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    company.verificationStatus = status;

    company.rejectionReason =
      status === "rejected" ? rejectionReason.trim() : "";

    company.verifiedAt =
      status === "approved" ? new Date() : null;

    await company.save();

    return res.status(200).json({
      success: true,
      message:
        status === "approved"
          ? "Company approved successfully"
          : "Company rejected successfully",
      company,
    });
  } catch (error) {
    console.error("Company Verification Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// GET ALL USERS
// GET /api/admin/users
// ==========================================

exports.getUsers = async (req, res) => {
  try {
    const {
      search = "",
      role = "all",
      status = "all",
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {
      role: { $in: ["employee", "employer"] },
    };

    // Role filter
    if (role !== "all") {
      if (!["employee", "employer"].includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid user role",
        });
      }

      filter.role = role;
    }

    // Account status filter
    if (status !== "all") {
      if (!["active", "inactive"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid account status",
        });
      }

      filter.isActive = status === "active";
    }

    // Search by name or email
    if (search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 10));
    const skip = (pageNumber - 1) * pageSize;

    const [users, totalUsers, totalEmployees, totalEmployers, activeUsers, inactiveUsers] =
      await Promise.all([
        User.find(filter)
          .select("name email role isActive createdAt")
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(pageSize)
          .lean(),

        User.countDocuments(filter),

        User.countDocuments({ role: "employee" }),

        User.countDocuments({ role: "employer" }),

        User.countDocuments({
          role: { $in: ["employee", "employer"] },
          isActive: true,
        }),

        User.countDocuments({
          role: { $in: ["employee", "employer"] },
          isActive: false,
        }),
      ]);

    return res.status(200).json({
      success: true,
      users,
      pagination: {
        currentPage: pageNumber,
        totalPages: Math.ceil(totalUsers / pageSize),
        totalUsers,
        pageSize,
      },
      stats: {
        totalEmployees,
        totalEmployers,
        activeUsers,
        inactiveUsers,
      },
    });
  } catch (error) {
    console.error("Get Admin Users Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch users",
    });
  }
};

// ==========================================
// ACTIVATE / DEACTIVATE USER
// PATCH /api/admin/users/:id/status
// ==========================================

exports.updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false",
      });
    }

    if (req.user?._id?.toString() === id) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own account status",
      });
    }

    const user = await User.findOne({
      _id: id,
      role: { $in: ["employee", "employer"] },
    }).select("name email role isActive");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Employee or employer account not found",
      });
    }

    user.isActive = isActive;
    await user.save();

    return res.status(200).json({
      success: true,
      message: isActive
        ? "User account activated successfully"
        : "User account deactivated successfully",
      user,
    });
  } catch (error) {
    console.error("Update User Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update user status",
    });
  }
};

// ==========================================
// ADMIN: GET ALL JOBS
// GET /api/admin/jobs
// ==========================================

exports.getAdminJobs = async (req, res) => {
  try {
    const {
      search = "",
      status = "all",
      page = 1,
      limit = 10,
    } = req.query;

    const allowedStatuses = ["active", "closed", "suspended"];

    if (status !== "all" && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job status",
      });
    }

    const filter = {};

    if (status !== "all") {
      filter.status = status;
    }

    const searchTerm = search.trim();

    if (searchTerm) {
      const escapedSearch = searchTerm.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const regex = new RegExp(escapedSearch, "i");

      const matchingCompanies = await CompanyProfile.find({
        companyName: regex,
      }).distinct("_id");

      filter.$or = [
        { title: regex },
        { category: regex },
        { location: regex },
        { jobType: regex },
        { company: { $in: matchingCompanies } },
      ];
    }

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 10));
    const skip = (pageNumber - 1) * pageSize;

    const [
      jobs,
      totalJobs,
      activeJobs,
      closedJobs,
      suspendedJobs,
    ] = await Promise.all([
      Job.find(filter)
        .populate("company", "companyName logo location industry")
        .populate("employer", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize)
        .lean(),

      Job.countDocuments(filter),

      Job.countDocuments({ status: "active" }),
      Job.countDocuments({ status: "closed" }),
      Job.countDocuments({ status: "suspended" }),
    ]);

    // Get application counts for the displayed jobs
    const jobIds = jobs.map((job) => job._id);

    const applicationCounts = await Application.aggregate([
      {
        $match: {
          job: { $in: jobIds },
        },
      },
      {
        $group: {
          _id: "$job",
          count: { $sum: 1 },
        },
      },
    ]);

    const countMap = new Map(
      applicationCounts.map((item) => [
        item._id.toString(),
        item.count,
      ])
    );

    const jobsWithApplicationCount = jobs.map((job) => ({
      ...job,
      applicationCount: countMap.get(job._id.toString()) || 0,
    }));

    return res.status(200).json({
      success: true,
      jobs: jobsWithApplicationCount,

      pagination: {
        currentPage: pageNumber,
        totalPages: Math.ceil(totalJobs / pageSize),
        totalJobs,
        pageSize,
      },

      stats: {
        totalJobs: activeJobs + closedJobs + suspendedJobs,
        activeJobs,
        closedJobs,
        suspendedJobs,
      },
    });
  } catch (error) {
    console.error("Admin Get Jobs Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch jobs",
    });
  }
};


// ==========================================
// ADMIN: UPDATE JOB STATUS
// PATCH /api/admin/jobs/:id/status
// ==========================================

exports.updateAdminJobStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const allowedStatuses = ["active", "closed", "suspended"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be active, closed or suspended",
      });
    }

    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    job.status = status;
    await job.save();

    const updatedJob = await Job.findById(id)
      .populate("company", "companyName logo location")
      .populate("employer", "name email");

    return res.status(200).json({
      success: true,
      message: `Job status updated to ${status} successfully`,
      job: updatedJob,
    });
  } catch (error) {
    console.error("Admin Update Job Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update job status",
    });
  }
};

// ==========================================
// ADMIN ANALYTICS
// GET /api/admin/analytics
// ==========================================

exports.getAdminAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Default: Last 12 months
    const now = new Date();

    const defaultStart = new Date(
      now.getFullYear(),
      now.getMonth() - 11,
      1
    );

    const from = startDate
      ? new Date(startDate)
      : defaultStart;

    const to = endDate
      ? new Date(endDate)
      : now;

    if (
      Number.isNaN(from.getTime()) ||
      Number.isNaN(to.getTime()) ||
      from > to
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid date range",
      });
    }

    // Include the complete end date
    const exclusiveEnd = new Date(to);
    if (endDate) {
      exclusiveEnd.setDate(exclusiveEnd.getDate() + 1);
    }

    const matchStage = {
      createdAt: {
        $gte: from,
        $lt: exclusiveEnd,
      },
    };

    const [
      overview,
      monthlyTrend,
      statusDistribution,
      companyPerformance,
      topJobs,
      categoryStats,
    ] = await Promise.all([

      // 1. Application overview
      Application.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: null,
            totalApplications: { $sum: 1 },
            applied: {
              $sum: {
                $cond: [{ $eq: ["$status", "applied"] }, 1, 0],
              },
            },
            shortlisted: {
              $sum: {
                $cond: [{ $eq: ["$status", "shortlisted"] }, 1, 0],
              },
            },
            interview: {
              $sum: {
                $cond: [{ $eq: ["$status", "interview"] }, 1, 0],
              },
            },
            hired: {
              $sum: {
                $cond: [{ $eq: ["$status", "hired"] }, 1, 0],
              },
            },
            rejected: {
              $sum: {
                $cond: [{ $eq: ["$status", "rejected"] }, 1, 0],
              },
            },
          },
        },
        { $project: { _id: 0 } },
      ]),

      // 2. Monthly application trend
      Application.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            applications: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
        {
          $project: {
            _id: 0,
            year: "$_id.year",
            month: "$_id.month",
            applications: 1,
          },
        },
      ]),

      // 3. Status distribution
      Application.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
        {
          $project: {
            _id: 0,
            status: "$_id",
            count: 1,
          },
        },
      ]),

      // 4. Company-wise hiring performance
      Application.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: "$company",
            totalApplications: { $sum: 1 },
            hired: {
              $sum: {
                $cond: [{ $eq: ["$status", "hired"] }, 1, 0],
              },
            },
            shortlisted: {
              $sum: {
                $cond: [{ $eq: ["$status", "shortlisted"] }, 1, 0],
              },
            },
            interviews: {
              $sum: {
                $cond: [{ $eq: ["$status", "interview"] }, 1, 0],
              },
            },
          },
        },
        {
          $lookup: {
            from: "companyprofiles",
            localField: "_id",
            foreignField: "_id",
            as: "company",
          },
        },
        {
          $unwind: {
            path: "$company",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $project: {
            _id: 0,
            companyName: {
              $ifNull: ["$company.companyName", "Unknown Company"],
            },
            totalApplications: 1,
            hired: 1,
            shortlisted: 1,
            interviews: 1,
          },
        },
        { $sort: { hired: -1, totalApplications: -1 } },
        { $limit: 10 },
      ]),

      // 5. Top jobs by applications
      Application.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: "$job",
            totalApplications: { $sum: 1 },
            hired: {
              $sum: {
                $cond: [{ $eq: ["$status", "hired"] }, 1, 0],
              },
            },
          },
        },
        {
          $lookup: {
            from: "jobs",
            localField: "_id",
            foreignField: "_id",
            as: "job",
          },
        },
        { $unwind: "$job" },
        {
          $lookup: {
            from: "companyprofiles",
            localField: "job.company",
            foreignField: "_id",
            as: "company",
          },
        },
        {
          $unwind: {
            path: "$company",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $project: {
            _id: 0,
            jobId: "$job._id",
            title: "$job.title",
            companyName: {
              $ifNull: ["$company.companyName", "Unknown Company"],
            },
            category: "$job.category",
            totalApplications: 1,
            hired: 1,
          },
        },
        { $sort: { totalApplications: -1 } },
        { $limit: 10 },
      ]),

      // 6. Job category statistics
      Application.aggregate([
        { $match: matchStage },
        {
          $lookup: {
            from: "jobs",
            localField: "job",
            foreignField: "_id",
            as: "job",
          },
        },
        { $unwind: "$job" },
        {
          $group: {
            _id: {
              $ifNull: ["$job.category", "Uncategorized"],
            },
            applications: { $sum: 1 },
            hired: {
              $sum: {
                $cond: [{ $eq: ["$status", "hired"] }, 1, 0],
              },
            },
          },
        },
        {
          $project: {
            _id: 0,
            category: "$_id",
            applications: 1,
            hired: 1,
          },
        },
        { $sort: { applications: -1 } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      message: "Analytics fetched successfully",
      dateRange: {
        startDate: from,
        endDate: to,
      },
      overview: overview[0] || {
        totalApplications: 0,
        applied: 0,
        shortlisted: 0,
        interview: 0,
        hired: 0,
        rejected: 0,
      },
      monthlyTrend,
      statusDistribution,
      companyPerformance,
      topJobs,
      categoryStats,
    });

  } catch (error) {
    console.error("Admin Analytics Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch analytics",
    });
  }
};
