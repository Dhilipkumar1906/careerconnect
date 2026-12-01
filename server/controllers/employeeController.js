
const EmployeeProfile = require("../models/employeeProfile");
const cloudinary = require("../config/cloudinary");

// Get employee profile
exports.getProfile = async (req, res) => {
  try {
    const profile = await EmployeeProfile.findOne({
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

// Create or update employee profile
exports.updateProfile = async (req, res) => {
  try {
    const {
      fullName,
      phone,
      headline,
      location,
      about,
      skills,
      education,
      experience,
      portfolio,
      linkedIn,
      github,
    } = req.body;

    const profile = await EmployeeProfile.findOneAndUpdate(
      { user: req.user.id },
      {
        $set: {
          fullName,
          phone,
          headline,
          location,
          about,
          skills,
          education,
          experience,
          portfolio,
          linkedIn,
          github,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Employee profile saved successfully",
      profile,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// Upload employee resume
exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a PDF resume",
      });
    }

    let profile = await EmployeeProfile.findOne({
      user: req.user.id,
    });

    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "careerconnect/resumes",
          resource_type: "raw",
          public_id: `${req.user.id}-${Date.now()}`,
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      stream.end(req.file.buffer);
    });

    // Delete old resume after new upload succeeds
    if (profile?.resume?.publicId) {
      try {
        await cloudinary.uploader.destroy(
          profile.resume.publicId,
          { resource_type: "raw" }
        );
      } catch (err) {
        console.error("Old resume deletion failed:", err.message);
      }
    }

    if (!profile) {
      profile = new EmployeeProfile({
        user: req.user.id,
      });
    }

    profile.resume = {
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id,
      originalName: req.file.originalname,
    };

    await profile.save();

    res.status(200).json({
      success: true,
      message: "Resume uploaded successfully",
      profile,
      resumeUrl: profile.resume.url,
      resumeName: profile.resume.originalName,
    });
  } catch (error) {
    console.error("Resume upload error:", error);

    res.status(500).json({
      success: false,
      message: "Resume upload failed",
    });
  }
};