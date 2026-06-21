const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ai-interview";
    await mongoose.connect(mongoUri);

    console.log("MongoDB Connected to:", mongoUri);
  } catch (err) {
    console.error("Database connection failed:", err);
  }
};

module.exports = connectDB;
