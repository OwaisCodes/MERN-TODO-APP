
import app from "./app.js";
import { env } from "./config/env.js";
import connectDB from "./db/connectDB.js";
import mongoose from "mongoose";

let server;

const startServer = async () => {
  try {
    // Connect to MongoDB before accepting requests.
    await connectDB();

    server = app.listen(env.PORT, () => {
      console.log(
        `Server running in ${env.NODE_ENV} mode on port ${env.PORT}`
      );
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

// const shutdown = (signal) => {
//   console.log(`${signal} received. Shutting down...`);

//   if (!server) {
//     process.exit(0);
//   }

//   server.close(() => {
//     console.log("HTTP server closed.");
//     process.exit(0);
//   });
// };

const shutdown = (signal) => {
  console.log(`${signal} received. Shutting down...`);

  if (!server) {
    mongoose.disconnect().finally(() => process.exit(0));
    return;
  }

  server.close(async () => {
    console.log("HTTP server closed.");

    try {
      await mongoose.disconnect();
      console.log("MongoDB connection closed.");
      process.exit(0);
    } catch (error) {
      console.error("Error closing MongoDB:", error.message);
      process.exit(1);
    }
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

startServer();
