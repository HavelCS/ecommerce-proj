// IMPORTS FROM PACKAGES
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const adminRouter = require("./routes/admin");
// IMPORTS FROM OTHER FILES
const authRouter = require("./routes/auth");
const productRouter = require("./routes/product");
const userRouter = require("./routes/user");

// INIT
const PORT = process.env.PORT || 3000;
const app = express();
const DB = process.env.MONGODB_URI || "mongodb+srv://aakarshsingh810_db_user:xc4RMSjUhtbSwdhd@cluster0.oj4jmcp.mongodb.net/?appName=Cluster0";

// Connections - cache for serverless
let cached = global._mongooseConnection;
if (!cached) {
  cached = global._mongooseConnection = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(DB).then((m) => {
      console.log("Connection Successful");
      return m;
    }).catch((e) => {
      cached.promise = null;
      throw e;
    });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

// middleware
app.use(cors({
  origin: process.env.CLIENT_URL || "*",
  credentials: true,
}));
app.use(express.json());

// Ensure DB is connected before handling requests
app.use((req, res, next) => {
  connectDB()
    .then(() => next())
    .catch((e) => {
      console.error("DB connection error:", e.message);
      res.status(500).json({ error: "Database connection failed", details: e.message });
    });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", db: mongoose.connection.readyState });
});

app.use(authRouter);
app.use(adminRouter);
app.use(productRouter);
app.use(userRouter);

if (process.env.VERCEL) {
  module.exports = app;
} else {
  connectDB();
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`connected at port ${PORT}`);
  });
}
