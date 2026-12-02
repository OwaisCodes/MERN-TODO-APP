
import {
  registerUser,
  loginUser,
  logoutUser,
} from "../services/authService.js";

export const register = async (req, res) => {
  const result = await registerUser(req.body);

  res.status(201).json({
    success: true,
    message: "Account created successfully",
    data: result,
  });
};

export const login = async (req, res) => {
  const result = await loginUser(req.body);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: result,
  });
};

export const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
      },
    },
  });
};

export const logout = async (req, res) => {
  await logoutUser(req.token, req.tokenExpiresAt);

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};
