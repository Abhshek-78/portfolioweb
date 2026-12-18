const express = require("express");
const rateLimit = require("express-rate-limit");

const {
    chatWithPortfolioAI,
} = require("../controllers/chatController");

const router = express.Router();

const chatLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many messages. Please try again later.",
    },
});

router.post("/", chatLimiter, chatWithPortfolioAI);

module.exports = router;