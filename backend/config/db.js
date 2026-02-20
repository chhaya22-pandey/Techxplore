const mongoose = require("mongoose");

const getUris = () => {
    const uris = [];

    if (process.env.MONGO_URI) {
        uris.push(process.env.MONGO_URI);
    }

    uris.push(process.env.LOCAL_MONGO_URI || "mongodb://127.0.0.1:27017/devtrack");

    return uris;
};

let reconnectTimer = null;

const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return true;
    }

    const uris = getUris();

    for (const uri of uris) {
        try {
            await mongoose.connect(uri, {
                serverSelectionTimeoutMS: 5000
            });
            console.log(`MongoDB Connected: ${uri}`);
            return true;
        } catch (error) {
            console.error(`DB Connection Failed (${uri}):`, error.message);
        }
    }

    return false;
};

const ensureDBConnection = () => {
    connectDB();

    if (!reconnectTimer) {
        reconnectTimer = setInterval(() => {
            if (mongoose.connection.readyState !== 1) {
                connectDB();
            }
        }, 15000);
    }

    mongoose.connection.on("disconnected", () => {
        console.warn("MongoDB disconnected. Reconnecting...");
    });
};

module.exports = {
    connectDB,
    ensureDBConnection
};
