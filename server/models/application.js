
const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
      index: true,
    },

    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CompanyProfile",
      required: true,
    },

    coverLetter: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: "",
    },

    resume: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: [
        "applied",
        "shortlisted",
        "interview",
        "hired",
        "rejected",
      ],
      default: "applied",
      index: true,
    },

    interviewDate: {
      type: Date,
      default: null,
    },

    employerNote: {
      type: String,
      trim: true,
      default: "",
    },
    jobResume: {
  publicId: {
    type: String,
    required: true,
  },
  originalName: {
    type: String,
    required: true,
  },
},
  },
  { timestamps: true }
);

// Prevent duplicate applications for the same job
applicationSchema.index(
  { job: 1, employee: 1 },
  { unique: true }
);

module.exports = mongoose.model("Application", applicationSchema);
