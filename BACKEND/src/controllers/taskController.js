
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  toggleTask,
  deleteTask,
  deleteCompletedTasks,
  reorderTasks,
  getTaskStats,
} from "../services/taskService.js";

export const create = async (req, res) => {
  const task = await createTask(req.user._id, req.body);

  res.status(201).json({
    success: true,
    message: "Task created successfully",
    data: { task },
  });
};

export const getAll = async (req, res) => {

  // const tasks = await getTasks(req.user._id, req.query);
  const tasks = await getTasks(req.user._id, req.validatedQuery);
  res.status(200).json({
    success: true,
    results: tasks.length,
    data: { tasks },
  });
};

export const getOne = async (req, res) => {
  const task = await getTaskById(req.user._id, req.params.id);

  res.status(200).json({
    success: true,
    data: { task },
  });
};

export const update = async (req, res) => {
  const task = await updateTask(
    req.user._id,
    req.params.id,
    req.body
  );

  res.status(200).json({
    success: true,
    message: "Task updated successfully",
    data: { task },
  });
};

export const toggle = async (req, res) => {
  const task = await toggleTask(req.user._id, req.params.id);

  res.status(200).json({
    success: true,
    message: "Task status updated",
    data: { task },
  });
};

export const remove = async (req, res) => {
  await deleteTask(req.user._id, req.params.id);

  res.status(200).json({
    success: true,
    message: "Task deleted successfully",
  });
};

export const clearCompleted = async (req, res) => {
  const result = await deleteCompletedTasks(req.user._id);

  res.status(200).json({
    success: true,
    message: "Completed tasks deleted",
    data: result,
  });
};

export const reorder = async (req, res) => {
  const tasks = await reorderTasks(req.user._id, req.body.taskIds);

  res.status(200).json({
    success: true,
    message: "Task order updated",
    data: { tasks },
  });
};

export const stats = async (req, res) => {
  const result = await getTaskStats(req.user._id);

  res.status(200).json({
    success: true,
    data: { stats: result },
  });
};