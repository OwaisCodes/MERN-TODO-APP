import { useCallback, useEffect, useState } from "react";
import {
  getTasks,
  getTaskStats,
  createTask,
  updateTask,
  toggleTask,
  deleteTask,
  deleteCompletedTasks,
  reorderTasks,
} from "../api/tasks.api";

const useTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    overdue: 0,
    personal: 0,
    professional: 0,
  });

  const [filters, setFilters] = useState({
    category: "",
    status: "",
    search: "",
    sort: "createdAt",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [taskData, statsData] = await Promise.all([
        getTasks({
          ...filters,
          category: filters.category || undefined,
          status: filters.status || undefined,
          search: filters.search || undefined,
        }),
        getTaskStats(),
      ]);

      setTasks(
        Array.isArray(taskData)
          ? taskData
          : taskData?.tasks || []
      );

      const result = statsData?.stats || statsData || {};

      setStats({
        total: result.total ?? 0,
        completed: result.completed ?? 0,
        pending: result.pending ?? 0,
        overdue: result.overdue ?? 0,
        personal:
          result.personal ?? result.byCategory?.Personal ?? 0,
        professional:
          result.professional ?? result.byCategory?.Professional ?? 0,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your tasks. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const addTask = async (taskData) => {
    const result = await createTask(taskData);
    await fetchTasks();
    return result;
  };

  const editTask = async (id, taskData) => {
    const result = await updateTask(id, taskData);
    await fetchTasks();
    return result;
  };

  const changeTaskStatus = async (id) => {
    await toggleTask(id);
    await fetchTasks();
  };

  // const removeTask = async (id) => {
  //   await deleteTask(id);
  //   await fetchTasks();
  // };

  const removeTask = async (id) => {
    const taskToDelete = tasks.find((task) => task._id === id);

    // Wait for the backend to confirm deletion first.
    await deleteTask(id);

    // Remove the task from the UI without reloading the entire list.
    setTasks((previousTasks) =>
      previousTasks.filter((task) => task._id !== id)
    );

    // Update dashboard statistics immediately.
    if (taskToDelete) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const isOverdue =
        taskToDelete.dueDate &&
        new Date(taskToDelete.dueDate) < today &&
        !taskToDelete.completed;

      setStats((previous) => ({
        ...previous,
        total: Math.max(0, previous.total - 1),
        completed: Math.max(
          0,
          previous.completed - (taskToDelete.completed ? 1 : 0)
        ),
        pending: Math.max(
          0,
          previous.pending - (taskToDelete.completed ? 0 : 1)
        ),
        overdue: Math.max(
          0,
          previous.overdue - (isOverdue ? 1 : 0)
        ),
        personal: Math.max(
          0,
          previous.personal -
          (taskToDelete.category === "Personal" ? 1 : 0)
        ),
        professional: Math.max(
          0,
          previous.professional -
          (taskToDelete.category === "Professional" ? 1 : 0)
        ),
      }));
    }
  };

  const clearCompleted = async () => {
    await deleteCompletedTasks();
    await fetchTasks();
  };


  // const updateTaskOrder = async (orderedTasks) => {
  //   const previousTasks = tasks;

  //   // Update the UI immediately.
  //   setTasks(orderedTasks);

  //   try {
  //     const taskIds = orderedTasks.map((task) => task._id);

  //     await reorderTasks(taskIds);

  //     // Refresh from the backend to confirm persistence.
  //     await fetchTasks();
  //   } catch (err) {
  //     // Restore the previous order if saving fails.
  //     setTasks(previousTasks);

  //     throw err;
  //   }
  // };


  const updateTaskOrder = async (orderedTasks) => {
    const previousTasks = tasks;

    setTasks(orderedTasks);

    try {
      const taskIds = orderedTasks.map((task) => task._id);

      await reorderTasks(taskIds);

      // The server has successfully saved the order.
      // No additional fetch is required here.
    } catch (err) {
      setTasks(previousTasks);
      throw err;
    }
  };


  return {
    tasks,
    stats,
    filters,
    setFilters,
    loading,
    error,
    fetchTasks,
    addTask,
    editTask,
    changeTaskStatus,
    removeTask,
    clearCompleted,
    updateTaskOrder,
  };
};

export default useTasks;