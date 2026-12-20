const express = require("express");
const multer = require("multer");
const protect = require("../middleware/authMiddleware");
const {
  getResume,
  downloadResume,
  uploadResume,
  deleteResume,
} = require("../controllers/resumeController");

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (
      file.mimetype !== "application/pdf" ||
      !file.originalname.toLowerCase().endsWith(".pdf")
    ) {
      callback(new Error("Upload a PDF file."));
      return;
    }
    callback(null, true);
  },
});

const handleResumeUpload = (req, res, next) => {
  upload.single("resume")(req, res, (error) => {
    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: "Resume file must be no larger than 10 MB.",
      });
    }

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return next();
  });
};

router.get("/", getResume);
router.get("/download", downloadResume);
router.post("/", protect, handleResumeUpload, uploadResume);
router.delete("/", protect, deleteResume);

module.exports = router;
