const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const authRouter = require("../routes/auth");
const adminRouter = require("../routes/admin");
const productRouter = require("../routes/product");
const userRouter = require("../routes/user");

const app = express();

const DB = process.env.MONGODB_URI || "mongodb+srv://aakarshsingh810_db_user:xc4RMSjUhtbSwdhd@cluster0.oj4jmcp.mongodb.net/?appName=Cluster0";

// Connect with await in middleware to ensure connection before handling requests
let dbPromise = null;
function connectDB() {
  if (!dbPromise) {
    dbPromise = mongoose.connect(DB, {
      serverSelectionTimeoutMS: 10000,
    }).then(() => {
      console.log("MongoDB connected successfully");
    }).catch((e) => {
      console.error("MongoDB connection failed:", e.message);
      dbPromise = null;
      throw e;
    });
  }
  return dbPromise;
}

app.use(cors({
  origin: process.env.CLIENT_URL || "*",
  credentials: true,
}));
app.use(express.json());

// Wait for DB before processing
app.use((req, res, next) => {
  connectDB()
    .then(() => next())
    .catch((e) => res.status(500).json({ error: "DB connection failed: " + e.message }));
});

app.use(authRouter);
app.use(adminRouter);
app.use(productRouter);
app.use(userRouter);

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: err.message });
});

module.exports = app;
