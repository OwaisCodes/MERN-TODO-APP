import { useState } from "react";
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import {
  ListTodo,
  LayoutDashboard,
  BriefcaseBusiness,
  UserRound,
  Plus,
  Search,
  LogOut,
  RefreshCw,
  Trash2,
  GripVertical,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import useAuth from "../hooks/useAuth";
import useTasks from "../hooks/useTasks";
import StatsCards from "../components/StatsCards";
import TaskCard from "../components/TaskCard";
import TaskForm from "../components/TaskForm";

const Dashboard = () => {
  const { user, logout } = useAuth();

  const {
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
  } = useTasks();

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [actionError, setActionError] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const dragEnabled =
    filters.sort === "order" &&
    !filters.search &&
    !filters.status &&
    !filters.category;

  const handleDragEnd = async (event) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = tasks.findIndex(
      (task) => task._id === active.id
    );

    const newIndex = tasks.findIndex(
      (task) => task._id === over.id
    );

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    const reorderedTasks = arrayMove(
      tasks,
      oldIndex,
      newIndex
    );

    setActionError("");

    try {
      await updateTaskOrder(reorderedTasks);
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
        "Unable to save the new task order."
      );
    }
  };

  const updateFilter = (name, value) => {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openCreateForm = () => {
    setEditingTask(null);
    setShowForm(true);
  };

  const openEditForm = (task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleFormSubmit = async (taskData) => {
    setActionError("");

    if (editingTask) {
      await editTask(editingTask._id, taskData);
    } else {
      await addTask(taskData);
    }

    setShowForm(false);
    setEditingTask(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    setActionError("");

    try {
      await removeTask(id);
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Unable to delete task."
      );
    }
  };

  const handleClearCompleted = async () => {
    if (stats.completed === 0) return;

    if (!window.confirm("Delete all completed tasks?")) return;

    setActionError("");

    try {
      await clearCompleted();
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
        "Unable to clear completed tasks."
      );
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      window.location.replace("/login");
    }
  };

  const handleTaskAction = async (action) => {
    setActionError("");

    try {
      await action();
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
        "Unable to update the task."
      );
    }
  };

  const personalCount = stats.personal;
  const professionalCount = stats.professional;

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">
            <ListTodo size={25} />
          </div>
          <span>TaskFlow</span>
        </div>

        <p className="sidebar-label">MENU</p>

        <nav className="sidebar-nav">
          <button
            className={`sidebar-link ${!filters.category ? "active" : ""}`}
            onClick={() => updateFilter("category", "")}
          >
            <LayoutDashboard size={19} />
            All Tasks
          </button>

          <button
            className={`sidebar-link ${filters.category === "Personal" ? "active" : ""}`}
            onClick={() => updateFilter("category", "Personal")}
          >
            <UserRound size={19} />
            Personal
          </button>

          <button
            className={`sidebar-link ${filters.category === "Professional" ? "active" : ""}`}
            onClick={() => updateFilter("category", "Professional")}
          >
            <BriefcaseBusiness size={19} />
            Professional
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div className="user-details">
              <strong>{user?.name}</strong>
              <span>{user?.email}</span>
            </div>
          </div>

          <button
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-greeting">YOUR WORKSPACE</p>
            <h1>Dashboard</h1>
            <p className="dashboard-subtitle">
              Here's an overview of your productivity.
            </p>
          </div>

          <button className="primary-button" onClick={openCreateForm}>
            <Plus size={18} />
            Add Task
          </button>
        </header>

        <StatsCards stats={stats} />

        <section className="category-summary">
          <div className="category-summary-item">
            <span className="summary-dot personal-dot" />
            <div>
              <strong>{personalCount}</strong>
              <span>Personal tasks</span>
            </div>
          </div>

          <div className="category-summary-item">
            <span className="summary-dot professional-dot" />
            <div>
              <strong>{professionalCount}</strong>
              <span>Professional tasks</span>
            </div>
          </div>
        </section>

        <section className="tasks-section">
          <div className="tasks-heading">
            <div>
              <h2>
                {filters.category || "All"} Tasks
              </h2>
              <p>Manage and track your activities.</p>
            </div>

            <button
              className="secondary-button refresh-button"
              onClick={fetchTasks}
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          <div className="task-toolbar">
            <div className="search-box">
              <Search size={18} />
              <input
                type="search"
                placeholder="Search tasks..."
                value={filters.search}
                onChange={(e) => updateFilter("search", e.target.value)}
              />
            </div>

            <select
              value={filters.status}
              onChange={(e) => updateFilter("status", e.target.value)}
              aria-label="Filter by status"
            >
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>

            <select
              value={filters.sort}
              onChange={(e) => updateFilter("sort", e.target.value)}
              aria-label="Sort tasks"
            >
              <option value="createdAt">Newest first</option>
              <option value="dueDate">Due date</option>
              <option value="title">Title</option>
              <option value="order">Custom order</option>
            </select>
          </div>

          {(error || actionError) && (
            <div className="form-error" role="alert">
              {actionError || error}
            </div>
          )}

          <div className="task-list-heading">
            <h3>Your Tasks</h3>

            {stats.completed > 0 && (
              <button
                className="clear-completed-button"
                onClick={handleClearCompleted}
              >
                <Trash2 size={15} />
                Clear completed
              </button>
            )}
          </div>

          {loading ? (
            <div className="tasks-message">
              Loading your tasks...
            </div>
          ) : (
            <div className="task-list">
              {dragEnabled && tasks.length > 0 && (
                <p className="drag-instruction">
                  <GripVertical size={15} />
                  Drag tasks to change their order.
                </p>
              )}

              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={tasks.map((task) => task._id)}
                  strategy={verticalListSortingStrategy}
                >
                  <AnimatePresence initial={false}>
                    {tasks.map((task) => (
                      <motion.div
                        key={task._id}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{
                          opacity: 0,
                          x: 25,
                          height: 0,
                          marginTop: 0,
                          marginBottom: 0,
                          transition: {
                            duration: 0.25,
                            ease: "easeInOut",
                          },
                        }}
                        transition={{
                          layout: {
                            duration: 0.25,
                            ease: "easeInOut",
                          },
                          opacity: { duration: 0.2 },
                        }}
                        style={{ overflow: "hidden" }}
                      >
                        <TaskCard
                          task={task}
                          dragEnabled={dragEnabled}
                          onToggle={(id) =>
                            handleTaskAction(() => changeTaskStatus(id))
                          }
                          onEdit={openEditForm}
                          onDelete={handleDelete}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </SortableContext>
              </DndContext>

              {tasks.length === 0 && (
                // <div className="empty-state">
                <motion.div
                  className="empty-state"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="empty-state-icon">
                    <ListTodo size={30} />
                  </div>

                  <h3>No tasks found</h3>

                  <p>
                    {filters.search || filters.status || filters.category
                      ? "Try changing your filters."
                      : "Create your first task and start getting things done."}
                  </p>

                  {!filters.search && (
                    <button
                      className="primary-button"
                      onClick={openCreateForm}
                    >
                      <Plus size={17} />
                      Create your first task
                    </button>
                  )}
                  {/* </div> */}
                </motion.div>
              )}
            </div>
          )}
        </section>
      </main>

      {
        showForm && (
          <TaskForm
            task={editingTask}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingTask(null);
            }}
          />
        )
      }
    </div >
  );
};

export default Dashboard;