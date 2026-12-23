const mongoose = require("mongoose");

const certificateSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    issuer: {
      type: String,
      default: "",
      trim: true,
      maxlength: 160,
    },
    issueDate: {
      type: String,
      default: "",
      trim: true,
      maxlength: 40,
    },
    credentialUrl: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2048,
    },
    imageFileId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    imageFilename: {
      type: String,
      required: true,
      maxlength: 180,
    },
    imageContentType: {
      type: String,
      required: true,
      enum: ["image/jpeg", "image/png", "image/webp"],
    },
    imageBytes: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Certificate", certificateSchema);
