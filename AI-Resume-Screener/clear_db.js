require("dotenv").config({ path: "./backend/.env" });
const mongoose = require("mongoose");

const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/resume_screener";

mongoose.connect(mongoUri).then(async () => {
  console.log("Connected to MongoDB");
  
  try {
    const db = mongoose.connection.db;
    
    // Clear candidates collection
    await db.collection("candidates").deleteMany({});
    console.log("✅ Cleared candidates");
    
    // Clear jobs collection
    await db.collection("jobs").deleteMany({});
    console.log("✅ Cleared jobs");
    
    console.log("\n🎉 All history cleared successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Error clearing database:", err.message);
    process.exit(1);
  }
}).catch((err) => {
  console.error("MongoDB connection error:", err.message);
  process.exit(1);
});
