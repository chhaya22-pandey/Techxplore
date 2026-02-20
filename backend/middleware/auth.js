const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const { connectDB } = require("../config/db");

const auth = async (req, res, next) => {

    let token = req.headers.authorization;

    if (!token) {
        return res.status(401).json({ message: "Access denied. No token." });
    }

    if (token.startsWith("Bearer ")) {
        token = token.slice(7);
    }

    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET);

        if (mongoose.connection.readyState !== 1) {
            const connected = await connectDB();
            if (!connected) {
                return res.status(503).json({ message: "Database unavailable. Check MongoDB connection." });
            }
        }

        const user = await User.findById(verified.id).select("_id role isLoggedIn");

        if (!user || !user.isLoggedIn) {
            return res.status(401).json({ message: "Session expired. Please login again." });
        }

        req.user = {
            id: user._id,
            role: user.role
        };

        next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
};

module.exports = auth;
