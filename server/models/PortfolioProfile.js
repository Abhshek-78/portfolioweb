const mongoose = require("mongoose");

const portfolioProfileSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "main",
      unique: true,
    },
    introduction: {
      type: String,
      default:
        "I am a passionate Full Stack Developer specializing in MERN Stack, Machine Learning and Cyber Security.\n\nI enjoy solving real-world problems through technology and building scalable web applications.",
      trim: true,
      maxlength: 4000,
    },
    role: {
      type: String,
      default: "Full Stack Developer | Machine Learning & Cybersecurity Enthusiast",
      trim: true,
      maxlength: 160,
    },
    location: {
      type: String,
      default: "knowledge park 1 Greater Noida, India 201310",
      trim: true,
      maxlength: 160,
    },
    heroVideo: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2048,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("PortfolioProfile", portfolioProfileSchema);
