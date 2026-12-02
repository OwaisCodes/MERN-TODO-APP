import express from "express";
import { authLimiter } from "../middleware/rateLimiter.js";

import {
  register,
  login,
  getMe,
  logout,
} from "../controllers/authController.js";

import validate from "../utils/validate.js";
import {
  registerSchema,
  loginSchema,
} from "../validators/authValidator.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// router.post("/register", validate(registerSchema), register);
// router.post("/login", validate(loginSchema), login);

router.post(
  "/register",
  authLimiter,
  validate(registerSchema),
  register
);

router.post(
  "/login",
  authLimiter,
  validate(loginSchema),
  login
);


router.get("/me", protect, getMe);
router.post("/logout", protect, logout);

export default router;