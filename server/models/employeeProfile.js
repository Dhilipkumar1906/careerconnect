
const mongoose = require("mongoose");

const employeeProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    fullName: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    phone: {
      type: String,
      trim: true,
    },

    headline: {
      type: String,
      trim: true,
      maxlength: 150,
    },

    location: {
      type: String,
      trim: true,
    },

    about: {
      type: String,
      maxlength: 1000,
    },

    skills: [{
      type: String,
      trim: true,
    }],

    education: [{
      institution: String,
      degree: String,
      fieldOfStudy: String,
      startYear: Number,
      endYear: Number,
      grade: String,
    }],

    experience: [{
      company: String,
      jobTitle: String,
      employmentType: String,
      startDate: Date,
      endDate: Date,
      currentlyWorking: {
        type: Boolean,
        default: false,
      },
      description: String,
    }],

    resume: {
      url: String,
      publicId: String,
      originalName: String,
    },

    portfolio: String,
    linkedIn: String,
    github: String,

    profileCompletion: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "EmployeeProfile",
  employeeProfileSchema
);
