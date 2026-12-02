
const express = require("express");
const router = express.Router();

const {
  createJob,
  getPublicJobs,
  getPublicJobById,
  getMyJobs,
  updateJob,
  deleteJob,
  saveJob,
  removeSavedJob,
  getSavedJobs,
} = require("../controllers/jobController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Employer jobs
router.get("/my-jobs", protect, authorize("employer"), getMyJobs);

// Employee saved jobs
router.get("/saved", protect, authorize("employee"), getSavedJobs);
router.post("/saved/:jobId", protect, authorize("employee"), saveJob);
router.delete("/saved/:jobId", protect, authorize("employee"), removeSavedJob);

// Public job browsing
router.get("/", getPublicJobs);
router.get("/:id", getPublicJobById);

// Employer job management
router.post("/", protect, authorize("employer"), createJob);
router.put("/:id", protect, authorize("employer"), updateJob);
router.delete("/:id", protect, authorize("employer"), deleteJob);

module.exports = router;
