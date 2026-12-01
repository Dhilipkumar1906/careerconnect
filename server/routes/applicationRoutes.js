
const express = require("express");
const multer = require("multer");
const router = express.Router();

const {
  applyForJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus,
} = require("../controllers/applicationController");

const { protect, authorize } = require("../middleware/authMiddleware");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const isPDF =
      file.mimetype === "application/pdf" &&
      file.originalname.toLowerCase().endsWith(".pdf");

    if (!isPDF) {
      return cb(new Error("Only PDF files are allowed"));
    }

    cb(null, true);
  },
});

// Handle file upload errors
const uploadResume = (req, res, next) => {
  upload.single("resume")(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        success: false,
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "Resume must be smaller than 5 MB."
            : error.message,
      });
    }

    next();
  });
};

// Employee routes
router.post(
  "/:jobId",
  protect,
  authorize("employee"),
  uploadResume,
  applyForJob
);

router.get(
  "/my-applications",
  protect,
  authorize("employee"),
  getMyApplications
);

// Employer routes
router.get(
  "/job/:jobId",
  protect,
  authorize("employer"),
  getJobApplications
);

router.patch(
  "/:applicationId/status",
  protect,
  authorize("employer"),
  updateApplicationStatus
);

module.exports = router;
