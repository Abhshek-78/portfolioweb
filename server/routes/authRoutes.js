const express = require("express");

const router = express.Router();

const {
  createAdmin,
  loginAdmin,
  getCurrentAdmin,
  logoutAdmin,
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");

router.post("/create-admin", protect, createAdmin);

router.post("/login", loginAdmin);

router.get("/me", protect, getCurrentAdmin);
router.post("/logout", logoutAdmin);

module.exports = router;