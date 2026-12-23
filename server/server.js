const express=require('express');
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });
const projectRoutes=require('./routes/projectRoute');
const cors = require("cors");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const portfolioProfileRoutes = require("./routes/portfolioProfileRoutes");
const educationRoutes = require("./routes/educationRoutes");
const experienceRoutes = require("./routes/experienceRoutes");
const seedLegacyEducation = require("./scripts/seedLegacyEducation");
const app = express();
const cookieParser = require("cookie-parser");
const skillRoutes = require("./routes/skillRoutes");
const chatRoutes = require("./routes/chatRoutes");
const resumeRoutes = require("./routes/resumeRoutes");
const certificateRoutes = require("./routes/certificateRoutes");
const normalizeOrigin = (configuredOrigin) => {
    const origin = configuredOrigin.trim();
    const url = new URL(
        /^[a-z][a-z\d+.-]*:\/\//i.test(origin) ? origin : `https://${origin}`,
    );

    if (url.protocol !== "http:" && url.protocol !== "https:") {
        throw new Error("CLIENT_URL entries must use HTTP or HTTPS.");
    }

    return url.origin;
};
const configuredOrigins = (process.env.CLIENT_URL || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
    .map(normalizeOrigin);
const allowedOrigins = new Set([
    ...configuredOrigins,
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]);
app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.has(origin)) {
            return callback(null, true);
        }

        return callback(new Error("Origin is not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
}));
app.use("/api/auth", authRoutes);
app.use("/api/profile", (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({
            success: false,
            message: "Database is unavailable. Check the MongoDB Atlas connection.",
        });
    }
    next();
});
app.use("/api/profile", portfolioProfileRoutes);
app.use("/api/resume", (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({
            success: false,
            message: "Database is unavailable. Check the MongoDB Atlas connection.",
        });
    }
    next();
});
app.use("/api/resume", resumeRoutes);
app.use("/api/certificates", (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({
            success: false,
            message: "Database is unavailable. Check the MongoDB Atlas connection.",
        });
    }
    next();
});
app.use("/api/certificates", certificateRoutes);
app.use("/api/education", (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({
            success: false,
            message: "Database is unavailable. Check the MongoDB Atlas connection.",
        });
    }
    next();
});
app.use("/api/education", educationRoutes);
app.use("/api/experience", (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({
            success: false,
            message: "Database is unavailable. Check the MongoDB Atlas connection.",
        });
    }
    next();
});
app.use("/api/experience", experienceRoutes);



app.use("/api/projects", (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({
            success: false,
            message: "Database is unavailable. Check the MongoDB Atlas connection.",
        });
    }
    next();
});
app.use("/api/projects", projectRoutes);


app.get("/health", (_req, res) => {
    const databaseConnected = mongoose.connection.readyState === 1;

    res.status(databaseConnected ? 200 : 503).json({
        status: databaseConnected ? "ok" : "unavailable",
    });
});

app.get('/',(req,res)=>{
    res.send('server in live ');
});

app.use("/api/skills", skillRoutes);
app.use("/api/chat", chatRoutes);
const startServer = async () => {
    try {
        await connectDB();
        await seedLegacyEducation();
    } catch (error) {
        console.error("Server started without a complete database initialization:", error.message);
    }

    const port = Number(process.env.PORT) || 3000;
    app.listen(port, "0.0.0.0", () => {
        console.log(`Server listening on port ${port}`);
    });
};

startServer();


