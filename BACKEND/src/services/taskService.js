
import mongoose from "mongoose";
import Task from "../models/Task.js";
import ApiError from "../utils/ApiError.js";

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const createTask = async (userId, data) => {
  const lastTask = await Task.findOne({ user: userId })
    .sort({ order: -1 })
    .select("order");

  const order = lastTask ? lastTask.order + 1 : 0;

  return Task.create({
    ...data,
    dueDate: data.dueDate ? new Date(data.dueDate) : null,
    user: userId,
    order,
  });
};

export const getTasks = async (userId, filters) => {
  const query = { user: userId };

  if (filters.category) {
    query.category = filters.category;
  }

  if (filters.status) {
    query.completed = filters.status === "completed";
  }

  if (filters.search) {
    query.title = {
      $regex: escapeRegex(filters.search),
      $options: "i",
    };
  }

  const sortOptions = {
    createdAt: { createdAt: -1 },
    dueDate: { dueDate: 1, createdAt: -1 },
    title: { title: 1 },
    order: { order: 1 },
  };

  return Task.find(query).sort(sortOptions[filters.sort]);
};

export const getTaskById = async (userId, taskId) => {
  if (!mongoose.isValidObjectId(taskId)) {
    throw new ApiError(400, "Invalid task ID");
  }

  const task = await Task.findOne({
    _id: taskId,
    user: userId,
  });

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  return task;
};

export const updateTask = async (userId, taskId, data) => {
  if (!mongoose.isValidObjectId(taskId)) {
    throw new ApiError(400, "Invalid task ID");
  }

  const updates = { ...data };

  if (updates.dueDate !== undefined) {
    updates.dueDate = updates.dueDate
      ? new Date(updates.dueDate)
      : null;
  }

  const task = await Task.findOneAndUpdate(
    { _id: taskId, user: userId },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  return task;
};

export const toggleTask = async (userId, taskId) => {
  if (!mongoose.isValidObjectId(taskId)) {
    throw new ApiError(400, "Invalid task ID");
  }

  const task = await Task.findOne({
    _id: taskId,
    user: userId,
  });

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  task.completed = !task.completed;
  await task.save();

  return task;
};

export const deleteTask = async (userId, taskId) => {
  if (!mongoose.isValidObjectId(taskId)) {
    throw new ApiError(400, "Invalid task ID");
  }

  const task = await Task.findOneAndDelete({
    _id: taskId,
    user: userId,
  });

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  return task;
};

export const deleteCompletedTasks = async (userId) => {
  const result = await Task.deleteMany({
    user: userId,
    completed: true,
  });

  return { deletedCount: result.deletedCount };
};

export const reorderTasks = async (userId, taskIds) => {
  const objectIds = taskIds.map(
    (id) => new mongoose.Types.ObjectId(id)
  );

  // Every supplied ID must belong to the logged-in user.
  const ownedTasks = await Task.countDocuments({
    user: userId,
    _id: { $in: objectIds },
  });

  if (ownedTasks !== taskIds.length) {
    throw new ApiError(400, "One or more task IDs are invalid");
  }

  const operations = objectIds.map((id, index) => ({
    updateOne: {
      filter: { _id: id, user: userId },
      update: { $set: { order: index } },
    },
  }));

  await Task.bulkWrite(operations);

  return Task.find({
    user: userId,
    _id: { $in: objectIds },
  }).sort({ order: 1 });
};

export const getTaskStats = async (userId) => {
  const now = new Date();

  const [total, completed, pending, overdue, categories] =
    await Promise.all([
      Task.countDocuments({ user: userId }),
      Task.countDocuments({ user: userId, completed: true }),
      Task.countDocuments({ user: userId, completed: false }),
      Task.countDocuments({
        user: userId,
        completed: false,
        dueDate: { $lt: now, $ne: null },
      }),
      Task.aggregate([
        { $match: { user: new mongoose.Types.ObjectId(userId) } },
        {
          $group: {
            _id: "$category",
            total: { $sum: 1 },
            completed: {
              $sum: { $cond: ["$completed", 1, 0] },
            },
            pending: {
              $sum: { $cond: ["$completed", 0, 1] },
            },
          },
        },
      ]),
    ]);

  return {
    total,
    completed,
    pending,
    overdue,
    categories: {
      Personal: categories.find((item) => item._id === "Personal") || {
        total: 0, completed: 0, pending: 0,
      },
      Professional: categories.find((item) => item._id === "Professional") || {
        total: 0, completed: 0, pending: 0,
      },
    },
  };
};
