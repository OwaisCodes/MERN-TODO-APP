import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import { apiLimiter } from "./middleware/rateLimiter.js";
import { env } from "./config/env.js";
import { API_PREFIX } from "./config/constants.js";
import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();
app.disable("x-powered-by");
// Security headers.
app.use(helmet());

// Restrict frontend access.
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Parse incoming JSON requests.
app.use(express.json({ limit: "10kb" }));

// Parse URL-encoded requests.
app.use(
  express.urlencoded({
    extended: true,
    limit: "10kb",
  })
);

// Apply general rate limiting to API routes.
app.use(API_PREFIX, apiLimiter);

// Basic health-check endpoint.
app.get(`${API_PREFIX}/health`, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Todo API is running",
    environment: env.NODE_ENV,
  });
});

// API routes will be registered here.
// app.use(`${API_PREFIX}/auth`, authLimiter, authRoutes);
app.use(`${API_PREFIX}/auth`, authRoutes);
app.use(`${API_PREFIX}/tasks`, taskRoutes);

// Handle unknown routes.
app.use(notFound);

// Centralized error handler must be last.
app.use(errorHandler);

export default app;