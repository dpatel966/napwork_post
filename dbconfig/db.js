const mongoose = require("mongoose");

const MONGO = "mongodb://127.0.0.1:27017/backendTask";

const connectDB = async () => {
  try {
    await mongoose.connect(MONGO);
    console.log("✅ MongoDB Connected Successfully");
  } catch (error) {
    console.error("❌ MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
