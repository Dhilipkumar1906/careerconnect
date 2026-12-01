
const express = require("express");
const multer = require("multer");

const router = express.Router();

const {
  getProfile,
  updateProfile,
  uploadResume,
} = require("../controllers/employeeController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

// Multer configuration
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype !== "application/pdf" ||
      !file.originalname.toLowerCase().endsWith(".pdf")
    ) {
      return cb(new Error("Only PDF files are allowed"));
    }

    cb(null, true);
  },
});

// Authentication
router.use(protect);
router.use(authorize("employee"));

// Employee profile routes
router.get("/profile", getProfile);
router.put("/profile", updateProfile);

// Resume upload route
router.post("/profile/resume", (req, res, next) => {
  upload.single("resume")(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        success: false,
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "Resume must be below 5 MB"
            : error.message,
      });
    }

    next();
  });
}, uploadResume);

module.exports = router;
