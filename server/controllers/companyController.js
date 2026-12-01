
const CompanyProfile = require("../models/companyProfile");

// Get company profile
exports.getProfile = async (req, res) => {
  try {
    const profile = await CompanyProfile.findOne({
      user: req.user.id,
    });

    res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Create or update company profile
exports.updateProfile = async (req, res) => {
  try {
    const {
      companyName,
      companyEmail,
      phone,
      website,
      industry,
      companySize,
      location,
      description,
    } = req.body;

    if (!companyName?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Company name is required",
      });
    }

    // Check existing company profile
    const existingProfile = await CompanyProfile.findOne({
      user: req.user.id,
    });

    const updateData = {
      companyName,
      companyEmail,
      phone,
      website,
      industry,
      companySize,
      location,
      description,
    };

    // Reset verification only when a rejected profile is resubmitted
    if (
      existingProfile &&
      existingProfile.verificationStatus === "rejected"
    ) {
      updateData.verificationStatus = "pending";
      updateData.rejectionReason = "";
      updateData.verifiedAt = null;
    }

    const profile = await CompanyProfile.findOneAndUpdate(
      { user: req.user.id },
      { $set: updateData },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Company profile saved successfully",
      profile,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
