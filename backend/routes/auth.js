const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const auth = require("../middleware/auth");
const { connectDB } = require("../config/db");

const router = express.Router();

const normalizeEmail = (value) => (value || "").trim().toLowerCase();

const isDatabaseReady = () => mongoose.connection.readyState === 1;
const dbUnavailableMessage = "Database unavailable. Check MongoDB Atlas IP whitelist or start local MongoDB.";
const ensureDatabase = async () => {
    if (isDatabaseReady()) {
        return true;
    }
    return connectDB();
};

/* SIGNUP */
router.post("/signup", async (req, res) => {
    try {
        if (!(await ensureDatabase())) {
            return res.status(503).json({ message: dbUnavailableMessage });
        }

        const { username, password, role } = req.body;
        const email = normalizeEmail(req.body.email);
        const studentEmail = normalizeEmail(req.body.studentEmail);

        if (!username || !email || !password) {
            return res.status(400).json({ message: "All fields required" });
        }

        const validRole = role === "parent" ? "parent" : "student";

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        if (validRole === "parent") {
            if (!studentEmail) {
                return res.status(400).json({ message: "Student email required" });
            }

            const studentExists = await User.findOne({ email: studentEmail, role: "student" });
            if (!studentExists) {
                return res.status(400).json({ message: "Student not found" });
            }
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            username,
            email,
            password: hashedPassword,
            role: validRole,
            studentEmail: validRole === "parent" ? studentEmail : null
        });

        await newUser.save();

        newUser.isLoggedIn = true;
        await newUser.save();

        const token = jwt.sign(
            { id: newUser._id, role: newUser.role },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(201).json({
            token,
            role: newUser.role,
            username: newUser.username
        });
    } catch (error) {
        console.error("Signup error:", error);
        res.status(500).json({ message: "Internal server error during signup" });
    }
});

/* LOGIN */
router.post("/login", async (req, res) => {
    try {
        if (!(await ensureDatabase())) {
            return res.status(503).json({ message: dbUnavailableMessage });
        }

        const email = normalizeEmail(req.body.email);
        const { password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "All fields required" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        if (user.isLoggedIn) {
            return res.status(409).json({ message: "This email is already logged in on another session" });
        }

        user.isLoggedIn = true;
        await user.save();

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            token,
            role: user.role,
            username: user.username
        });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ message: "Internal server error during login" });
    }
});

/* LOGOUT */
router.post("/logout", auth, async (req, res) => {
    try {
        if (!(await ensureDatabase())) {
            return res.status(503).json({ message: dbUnavailableMessage });
        }

        await User.findByIdAndUpdate(req.user.id, { isLoggedIn: false });
        res.json({ message: "Logged out successfully" });
    } catch (error) {
        console.error("Logout error:", error);
        res.status(500).json({ message: "Internal server error during logout" });
    }
});

module.exports = router;
