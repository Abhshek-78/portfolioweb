const express = require("express");
const multer = require("multer");
const protect = require("../middleware/authMiddleware");
const {
  getCertificates,
  getCertificateImage,
  createCertificate,
  updateCertificate,
  deleteCertificate,
} = require("../controllers/certificateController");

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      callback(new Error("Upload a JPEG, PNG or WebP image."));
      return;
    }
    callback(null, true);
  },
});

const handleCertificateImage = (req, res, next) => {
  upload.single("image")(req, res, (error) => {
    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: "Certificate image must be no larger than 5 MB.",
      });
    }

    if (error) {
      return res.status(400).json({ success: false, message: error.message });
    }

    return next();
  });
};

router.get("/", getCertificates);
router.get("/:id/image", getCertificateImage);
router.post("/", protect, handleCertificateImage, createCertificate);
router.put("/:id", protect, handleCertificateImage, updateCertificate);
router.delete("/:id", protect, deleteCertificate);

module.exports = router;
