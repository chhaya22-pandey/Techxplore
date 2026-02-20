const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const auth = require("../middleware/auth");
const User = require("../models/User");
const { connectDB } = require("../config/db");

const isDatabaseReady = () => mongoose.connection.readyState === 1;
const dbUnavailableMessage = "Database unavailable. Check MongoDB Atlas IP whitelist or start local MongoDB.";
const ensureDatabase = async () => {
    if (isDatabaseReady()) {
        return true;
    }
    return connectDB();
};

router.get("/data", auth, async (req, res) => {
    try {
        if (!(await ensureDatabase())) {
            return res.status(503).json({ message: dbUnavailableMessage });
        }

        const user = await User.findById(req.user.id).select("-password");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (user.role === "student") {
            return res.json({ role: "student", user });
        }

        if (user.role === "parent") {
            const student = await User.findOne({
                email: user.studentEmail,
                role: "student"
            }).select("-password");

            return res.json({
                role: "parent",
                parent: user,
                student: student || null
            });
        }

        return res.status(400).json({ message: "Invalid user role" });
    } catch (error) {
        console.error("Dashboard data error:", error);
        res.status(500).json({ message: "Internal server error while loading dashboard" });
    }
});

module.exports = router;
