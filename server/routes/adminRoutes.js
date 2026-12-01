
const express = require("express");
const router = express.Router();

const {
  getDashboardStats,
  getCompanies,
  updateCompanyVerification,
  getUsers,
  updateUserStatus,
  getAdminJobs,
  updateAdminJobStatus,
   getAdminAnalytics,
} = require("../controllers/adminController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

// Admin-only access
router.use(protect);
router.use(authorize("admin"));

// Dashboard
router.get("/dashboard", getDashboardStats);

// Company management
router.get("/companies", getCompanies);

router.patch(
  "/companies/:id/verification",
  updateCompanyVerification
);

// User management
router.get("/users", getUsers);

router.patch(
  "/users/:id/status",
  updateUserStatus
);

// Job Management
router.get("/jobs", getAdminJobs);

router.patch(
  "/jobs/:id/status",
  updateAdminJobStatus
);
router.get("/analytics", getAdminAnalytics);

module.exports = router;
