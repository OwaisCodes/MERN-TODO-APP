import api from "./axios";

// Register a new user.
export const registerUser = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return response.data.data;
};

// Login an existing user.
export const loginUser = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  return response.data.data;
};

// Get currently authenticated user.
export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data.data.user;
};

// Logout and invalidate the JWT on the backend.
export const logoutUser = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};