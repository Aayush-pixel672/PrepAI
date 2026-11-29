const express = require('express');
const cors = require("cors")
const app = express();
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true
}));
const cookieParser = require('cookie-parser');

app.use(express.json());
app.use(cookieParser());
const authRouter = require('./routes/auth.routes');
const interviewRouter = require('./routes/interview.routes');
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "PrepAI Backend is running"
    });
});
app.use('/api/interview', interviewRouter);
app.use('/api/auth', authRouter);

module.exports = app;