const express=require('express');
require("dotenv").config();
const projectRoutes=require('./routes/projectRoute');
const cors = require("cors");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const authRoutes = require("router");
const app = express();
app.use(express.json());
const cookieParser = require("cookie-parser");
app.use("/api/auth", authRoutes);
app.use(cookieParser());
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
}));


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

app.get('/',(req,res)=>{
    res.send('server in live ');
});


const startServer = async () => {
    try {
        await connectDB();
    } catch (error) {
        console.error("Server started without a database connection.");
    }

    app.listen(process.env.PORT, () => {
        console.log(`http://localhost:${process.env.PORT}`);
    });
};

startServer();


