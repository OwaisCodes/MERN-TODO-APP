
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import BlacklistedToken from "../models/BlacklistedToken.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { env } from "../config/env.js";
import { hashToken } from "../utils/tokenUtils.js";

const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new ApiError(401, "Authentication required");
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    throw new ApiError(401, "Authentication required");
  }

  let decoded;

  try {
    decoded = jwt.verify(token, env.JWT_SECRET);
  } catch {
    throw new ApiError(401, "Invalid or expired token");
  }

  if (
    typeof decoded === "string" ||
    typeof decoded.sub !== "string" ||
    !decoded.exp
  ) {
    throw new ApiError(401, "Invalid authentication token");
  }

  const hashedToken = hashToken(token);

  const blacklistedToken = await BlacklistedToken.exists({
    token: hashedToken,
  });

  if (blacklistedToken) {
    throw new ApiError(401, "Session has been invalidated");
  }

  const user = await User.findById(decoded.sub);

  if (!user) {
    throw new ApiError(401, "User account no longer exists");
  }

  req.user = user;
  req.token = token;
  req.tokenExpiresAt = new Date(decoded.exp * 1000);

  next();
});

export default protect;
