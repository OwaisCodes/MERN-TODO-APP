import api from "./axios";

// Get tasks with optional filters.
export const getTasks = async (filters = {}) => {
  const response = await api.get("/tasks", {
    params: filters,
  });

  return response.data.data;
};

// Get dashboard statistics.
export const getTaskStats = async () => {
  const response = await api.get("/tasks/stats");
  return response.data.data;
};

// Create a task.
export const createTask = async (taskData) => {
  const response = await api.post("/tasks", taskData);
  return response.data.data;
};

// Update a task.
export const updateTask = async (id, taskData) => {
  const response = await api.put(`/tasks/${id}`, taskData);
  return response.data.data;
};

// Toggle task completion.
export const toggleTask = async (id) => {
  const response = await api.patch(`/tasks/${id}/toggle`);
  return response.data.data;
};

// Delete one task.
export const deleteTask = async (id) => {
  const response = await api.delete(`/tasks/${id}`);
  return response.data;
};

// Delete all completed tasks.
export const deleteCompletedTasks = async () => {
  const response = await api.delete("/tasks/completed");
  return response.data;
};

// Reorder tasks.
export const reorderTasks = async (taskIds) => {
  const response = await api.patch("/tasks/reorder", {
    taskIds,
  });

  return response.data.data;
};