const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const { connectDB, ensureDBConnection } = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

// API routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/dashboard", require("./routes/dashboard"));
app.use("/api/compare", require("./routes/compare"));

// Serve frontend after API routes
app.use(express.static(path.join(__dirname, "../frontend")));

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    const connected = await connectDB();
    if (!connected) {
        console.warn("Starting server without active DB connection. Reconnect loop enabled.");
    }

    ensureDBConnection();

    app.listen(PORT, () => {
        console.log(`Server running on ${PORT}`);
    });
};

startServer().catch((error) => {
    console.error("Server startup failed:", error.message);
    process.exit(1);
});
