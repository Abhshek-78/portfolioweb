const mongoose = require("mongoose");
const Resume = require("../models/Resume");

const MAX_RESUME_SIZE = 10 * 1024 * 1024;
const PDF_SIGNATURE = Buffer.from("%PDF-");
const GRIDFS_BUCKET_NAME = "resumes";

const getResumeBucket = () => {
  const database = mongoose.connection.db;
  if (!database) {
    throw new Error("MongoDB is not connected.");
  }

  return new mongoose.mongo.GridFSBucket(database, {
    bucketName: GRIDFS_BUCKET_NAME,
  });
};

const serializeResume = (resume) =>
  resume?.fileId
    ? {
        filename: resume.filename,
        bytes: resume.bytes,
        uploadedAt: resume.updatedAt,
      }
    : null;

const sanitizeFilename = (filename) => {
  const safeName = filename
    .split(/[\\/]/)
    .pop()
    .replace(/[^\w.-]/g, "_")
    .slice(0, 180);

  return safeName.toLowerCase().endsWith(".pdf")
    ? safeName
    : `${safeName.slice(0, 176)}.pdf`;
};

const uploadToGridFS = async (file, filename) => {
  const bucket = getResumeBucket();
  const uploadStream = bucket.openUploadStream(filename, {
    contentType: "application/pdf",
  });

  try {
    await new Promise((resolve, reject) => {
      uploadStream.once("finish", resolve);
      uploadStream.once("error", reject);
      uploadStream.end(file.buffer);
    });
  } catch (error) {
    try {
      await uploadStream.abort();
    } catch (cleanupError) {
      console.error("Failed to clean up incomplete GridFS upload:", cleanupError);
    }
    throw error;
  }

  return uploadStream.id;
};

const deleteFromGridFS = async (fileId) => {
  if (!fileId) {
    return;
  }

  const bucket = getResumeBucket();
  const storedFile = await bucket.find({ _id: fileId }).next();
  if (storedFile) {
    await bucket.delete(fileId);
  }
};

const getResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ key: "main" }).lean();
    return res
      .status(200)
      .json({ success: true, resume: serializeResume(resume) });
  } catch (error) {
    console.error("Failed to fetch resume:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch resume.",
    });
  }
};

const downloadResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ key: "main" }).lean();

    if (!resume?.fileId) {
      return res.status(404).json({
        success: false,
        message: "No resume is currently available.",
      });
    }

    const bucket = getResumeBucket();
    const storedFile = await bucket.find({ _id: resume.fileId }).next();
    if (!storedFile) {
      return res.status(404).json({
        success: false,
        message: "The stored resume file is unavailable.",
      });
    }

    const filename = sanitizeFilename(resume.filename || "Resume.pdf");
    const downloadStream = bucket.openDownloadStream(resume.fileId);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Length", storedFile.length);
    res.setHeader("Cache-Control", "no-store");

    downloadStream.once("error", (error) => {
      console.error("Failed to stream resume download:", error);
      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: "Failed to download resume.",
        });
      } else {
        res.destroy(error);
      }
    });

    return downloadStream.pipe(res);
  } catch (error) {
    console.error("Failed to download resume:", error);
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Failed to download resume.",
      });
    }
    return res.destroy(error);
  }
};

const uploadResume = async (req, res) => {
  const file = req.file;

  if (!file) {
    return res.status(400).json({
      success: false,
      message: "Choose a PDF resume to upload.",
    });
  }

  if (
    file.mimetype !== "application/pdf" ||
    !file.originalname.toLowerCase().endsWith(".pdf") ||
    file.size > MAX_RESUME_SIZE ||
    !file.buffer.subarray(0, PDF_SIGNATURE.length).equals(PDF_SIGNATURE)
  ) {
    return res.status(400).json({
      success: false,
      message: "Upload a valid PDF file no larger than 10 MB.",
    });
  }

  const filename = sanitizeFilename(file.originalname);
  let uploadedFileId;
  let previousResume;
  let savedResume;

  try {
    previousResume = await Resume.findOne({ key: "main" });
    uploadedFileId = await uploadToGridFS(file, filename);
    savedResume = await Resume.findOneAndUpdate(
      { key: "main" },
      {
        $set: {
          fileId: uploadedFileId,
          filename,
          bytes: file.size,
        },
        $unset: {
          publicId: 1,
          resourceType: 1,
          secureUrl: 1,
        },
        $setOnInsert: { key: "main" },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
        strict: false,
      },
    );
  } catch (error) {
    if (uploadedFileId) {
      try {
        await deleteFromGridFS(uploadedFileId);
      } catch (cleanupError) {
        console.error(
          "Failed to clean up incomplete resume upload:",
          cleanupError,
        );
      }
    }

    console.error("Failed to upload resume:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to upload resume to MongoDB.",
    });
  }

  if (
    previousResume?.fileId &&
    previousResume.fileId.toString() !== uploadedFileId.toString()
  ) {
    try {
      await deleteFromGridFS(previousResume.fileId);
    } catch (error) {
      console.error("Failed to remove replaced resume from GridFS:", error);
    }
  }

  return res.status(200).json({
    success: true,
    resume: serializeResume(savedResume),
  });
};

const deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ key: "main" });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "No resume is currently available.",
      });
    }

    await deleteFromGridFS(resume.fileId);
    await Resume.deleteOne({ _id: resume._id });

    return res.status(200).json({
      success: true,
      message: "Resume deleted successfully.",
    });
  } catch (error) {
    console.error("Failed to delete resume:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete resume.",
    });
  }
};

module.exports = {
  getResume,
  downloadResume,
  uploadResume,
  deleteResume,
};
