const mongoose = require("mongoose");

const CourseSchema = new mongoose.Schema({
    name: String,
    progress: Number
});

const UserSchema = new mongoose.Schema({
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },

    role: {
        type: String,
        enum: ["student", "parent"],
        default: "student"
    },

    studentEmail: { type: String, default: null },
    isLoggedIn: { type: Boolean, default: false },

    totalProjects: { type: Number, default: 0 },
    totalHours: { type: Number, default: 0 },
    overallCompletion: { type: Number, default: 0 },

    courses: [CourseSchema],

    monthlyProgress: {
        Jan: { type: Number, default: 0 },
        Feb: { type: Number, default: 0 },
        Mar: { type: Number, default: 0 },
        Apr: { type: Number, default: 0 },
        May: { type: Number, default: 0 },
        Jun: { type: Number, default: 0 }
    },

    recentTopics: [{ type: String }]

}, { timestamps: true });

module.exports = mongoose.model("User", UserSchema);
