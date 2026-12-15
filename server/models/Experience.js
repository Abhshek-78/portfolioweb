const mongoose = require("mongoose");

const experienceSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    jobTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    employmentType: {
      type: String,
      enum: ["Internship", "Job"],
      default: "Job",
      required: true,
    },
    startYear: {
      type: Number,
      required: true,
      min: 1900,
      max: 2200,
    },
    endYear: {
      type: String,
      required: true,
      trim: true,
    },
    responsibilities: {
      type: [String],
      default: [],
    },
    technologies: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Experience", experienceSchema);
