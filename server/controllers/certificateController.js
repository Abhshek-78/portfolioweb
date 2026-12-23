const mongoose = require("mongoose");
const Certificate = require("../models/Certificate");

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const GRIDFS_BUCKET_NAME = "certificates";
const imageSignatures = {
  "image/jpeg": (buffer) =>
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff,
  "image/png": (buffer) =>
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
  "image/webp": (buffer) =>
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP",
};

const getCertificateBucket = () => {
  const database = mongoose.connection.db;
  if (!database) {
    throw new Error("MongoDB is not connected.");
  }

  return new mongoose.mongo.GridFSBucket(database, {
    bucketName: GRIDFS_BUCKET_NAME,
  });
};

const serializeCertificate = (certificate) => ({
  _id: certificate._id,
  title: certificate.title,
  issuer: certificate.issuer,
  issueDate: certificate.issueDate,
  credentialUrl: certificate.credentialUrl,
  imageUrl: `/api/certificates/${certificate._id}/image`,
  createdAt: certificate.createdAt,
  updatedAt: certificate.updatedAt,
});

const validateCertificate = ({ title, credentialUrl }) => {
  if (typeof title !== "string" || !title.trim()) {
    return "Certificate title is required.";
  }

  if (credentialUrl && !/^https?:\/\/\S+$/i.test(credentialUrl)) {
    return "Credential URL must be a valid HTTP or HTTPS URL.";
  }

  return null;
};

const validateImage = (file) =>
  file &&
  file.size <= MAX_IMAGE_SIZE &&
  imageSignatures[file.mimetype]?.(file.buffer);

const uploadImage = async (file, filename) => {
  const bucket = getCertificateBucket();
  const uploadStream = bucket.openUploadStream(filename, {
    contentType: file.mimetype,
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
      console.error("Failed to clean up incomplete certificate upload:", cleanupError);
    }
    throw error;
  }

  return uploadStream.id;
};

const deleteImage = async (fileId) => {
  if (!fileId) return;

  const bucket = getCertificateBucket();
  const storedFile = await bucket.find({ _id: fileId }).next();
  if (storedFile) {
    await bucket.delete(fileId);
  }
};

const getCertificates = async (_req, res) => {
  try {
    const certificates = await Certificate.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json({
      success: true,
      certificates: certificates.map(serializeCertificate),
    });
  } catch (error) {
    console.error("Failed to fetch certificates:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch certificates.",
    });
  }
};

const getCertificateImage = async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id).lean();
    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: "Certificate not found.",
      });
    }

    const bucket = getCertificateBucket();
    const storedFile = await bucket.find({ _id: certificate.imageFileId }).next();
    if (!storedFile) {
      return res.status(404).json({
        success: false,
        message: "The certificate image is unavailable.",
      });
    }

    res.setHeader("Content-Type", certificate.imageContentType);
    res.setHeader("Content-Length", storedFile.length);
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.setHeader("X-Content-Type-Options", "nosniff");

    const downloadStream = bucket.openDownloadStream(certificate.imageFileId);
    downloadStream.once("error", (error) => {
      console.error("Failed to stream certificate image:", error);
      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: "Failed to load certificate image.",
        });
      } else {
        res.destroy(error);
      }
    });
    return downloadStream.pipe(res);
  } catch (error) {
    console.error("Failed to fetch certificate image:", error);
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Failed to load certificate image.",
      });
    }
    return res.destroy(error);
  }
};

const createCertificate = async (req, res) => {
  const validationError = validateCertificate(req.body || {});
  if (validationError) {
    return res.status(400).json({ success: false, message: validationError });
  }

  if (!validateImage(req.file)) {
    return res.status(400).json({
      success: false,
      message: "Choose a valid JPEG, PNG or WebP image no larger than 5 MB.",
    });
  }

  let imageFileId;
  try {
    const filename = req.file.originalname.replace(/[^\w.-]/g, "_").slice(-180);
    imageFileId = await uploadImage(req.file, filename || "certificate-image");
    const certificate = await Certificate.create({
      title: req.body.title,
      issuer: req.body.issuer || "",
      issueDate: req.body.issueDate || "",
      credentialUrl: req.body.credentialUrl || "",
      imageFileId,
      imageFilename: filename || "certificate-image",
      imageContentType: req.file.mimetype,
      imageBytes: req.file.size,
    });

    return res.status(201).json({
      success: true,
      certificate: serializeCertificate(certificate),
    });
  } catch (error) {
    if (imageFileId) {
      try {
        await deleteImage(imageFileId);
      } catch (cleanupError) {
        console.error("Failed to clean up certificate image:", cleanupError);
      }
    }
    console.error("Failed to create certificate:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to save certificate.",
    });
  }
};

const updateCertificate = async (req, res) => {
  const validationError = validateCertificate(req.body || {});
  if (validationError) {
    return res.status(400).json({ success: false, message: validationError });
  }

  if (req.file && !validateImage(req.file)) {
    return res.status(400).json({
      success: false,
      message: "Choose a valid JPEG, PNG or WebP image no larger than 5 MB.",
    });
  }

  let newImageFileId;
  try {
    const certificate = await Certificate.findById(req.params.id);
    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: "Certificate not found.",
      });
    }

    const previousImageFileId = certificate.imageFileId;
    if (req.file) {
      const filename = req.file.originalname.replace(/[^\w.-]/g, "_").slice(-180);
      newImageFileId = await uploadImage(req.file, filename || "certificate-image");
      certificate.imageFileId = newImageFileId;
      certificate.imageFilename = filename || "certificate-image";
      certificate.imageContentType = req.file.mimetype;
      certificate.imageBytes = req.file.size;
    }

    certificate.title = req.body.title;
    certificate.issuer = req.body.issuer || "";
    certificate.issueDate = req.body.issueDate || "";
    certificate.credentialUrl = req.body.credentialUrl || "";
    await certificate.save();

    if (newImageFileId) {
      try {
        await deleteImage(previousImageFileId);
      } catch (error) {
        console.error("Failed to remove replaced certificate image:", error);
      }
    }

    return res.status(200).json({
      success: true,
      certificate: serializeCertificate(certificate),
    });
  } catch (error) {
    if (newImageFileId) {
      try {
        await deleteImage(newImageFileId);
      } catch (cleanupError) {
        console.error("Failed to clean up replacement certificate image:", cleanupError);
      }
    }
    console.error("Failed to update certificate:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update certificate.",
    });
  }
};

const deleteCertificate = async (req, res) => {
  try {
    const certificate = await Certificate.findByIdAndDelete(req.params.id);
    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: "Certificate not found.",
      });
    }

    try {
      await deleteImage(certificate.imageFileId);
    } catch (error) {
      console.error("Failed to remove deleted certificate image:", error);
      return res.status(500).json({
        success: false,
        message: "Certificate was removed, but its image could not be deleted.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Certificate deleted successfully.",
    });
  } catch (error) {
    console.error("Failed to delete certificate:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete certificate.",
    });
  }
};

module.exports = {
  getCertificates,
  getCertificateImage,
  createCertificate,
  updateCertificate,
  deleteCertificate,
};
