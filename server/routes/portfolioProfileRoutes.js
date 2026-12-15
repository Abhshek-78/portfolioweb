const express = require("express");
const {
  getPortfolioProfile,
  updatePortfolioProfile,
} = require("../controllers/portfolioProfileController");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getPortfolioProfile);
router.put("/", protect, updatePortfolioProfile);

module.exports = router;
