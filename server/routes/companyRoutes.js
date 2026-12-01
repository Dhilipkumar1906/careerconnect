
const express = require("express");
const router = express.Router();

const {
  getProfile,
  updateProfile,
} = require("../controllers/companyController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

router.use(protect);
router.use(authorize("employer"));

router.get("/profile", getProfile);
router.put("/profile", updateProfile);

module.exports = router;
