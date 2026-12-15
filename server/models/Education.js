const mongoose = require("mongoose");

const educationSchema = new mongoose.Schema(
  {
    institutionName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    degree: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    course: {
      type: String,
      default: "",
      trim: true,
      maxlength: 160,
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
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 3000,
    },
    achievements: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Education", educationSchema);
