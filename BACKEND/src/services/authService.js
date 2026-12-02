
import User from "../models/User.js";
import BlacklistedToken from "../models/BlacklistedToken.js";
import ApiError from "../utils/ApiError.js";
import {
  generateToken,
  hashToken,
} from "../utils/tokenUtils.js";

const createAuthResponse = (user) => {
  const token = generateToken(user._id);

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
    token,
  };
};

export const registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const user = await User.create({
    name,
    email,
    password,
  });

  return createAuthResponse(user);
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password");
  }

  return createAuthResponse(user);
};

export const logoutUser = async (token, expiresAt) => {
  const hashedToken = hashToken(token);

  await BlacklistedToken.updateOne(
    { token: hashedToken },
    {
      $setOnInsert: {
        token: hashedToken,
        expiresAt,
      },
    },
    { upsert: true }
  );

  return true;
};
