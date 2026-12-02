
const express = require("express");
const cors = require("cors");

const userRoutes = require("./routes/userRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to BuildMate Backend"
    });
});

// Health route
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "BuildMate API is healthy"
    });
});

// User routes
app.use("/api/users", userRoutes);

module.exports = app;
