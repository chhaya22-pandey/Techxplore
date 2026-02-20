require("dotenv").config();
const mongoose = require("mongoose");

const testUri = async (label, uri, timeoutMs) => {
    if (!uri) {
        console.log(`${label}: MISSING_URI`);
        return;
    }

    try {
        await mongoose.connect(uri, { serverSelectionTimeoutMS: timeoutMs });
        console.log(`${label}: OK`);
        await mongoose.disconnect();
    } catch (error) {
        console.log(`${label}: FAIL -> ${error.message}`);
    }
};

(async () => {
    await testUri("ATLAS", process.env.MONGO_URI, 8000);
    await testUri("LOCAL", process.env.LOCAL_MONGO_URI || "mongodb://127.0.0.1:27017/devtrack", 3000);
})();
