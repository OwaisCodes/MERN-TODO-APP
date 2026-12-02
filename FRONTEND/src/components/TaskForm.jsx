import { useEffect, useState } from "react";
import { X } from "lucide-react";

const getInitialValues = (task) => ({
  title: task?.title || "",
  category: task?.category || "Personal",
  dueDate: task?.dueDate
    ? new Date(task.dueDate).toISOString().slice(0, 10)
    : "",
});

const TaskForm = ({ task, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState(getInitialValues(task));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setFormData(getInitialValues(task));
    setError("");
  }, [task]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.title.trim()) {
      setError("Task title is required.");
      return;
    }

    if (formData.title.trim().length > 200) {
      setError("Task title cannot exceed 200 characters.");
      return;
    }

    try {
      setSubmitting(true);

      await onSubmit({
        title: formData.title.trim(),
        category: formData.category,
        dueDate: formData.dueDate
          ? new Date(`${formData.dueDate}T00:00:00`).toISOString()
          : null,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save the task. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="task-form-overlay">
      <section
        className="task-form-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-title"
      >
        <div className="task-form-heading">
          <div>
            <h2 id="task-form-title">
              {task ? "Edit Task" : "Create New Task"}
            </h2>
            <p>Organize your next activity.</p>
          </div>

          <button
            type="button"
            className="icon-button"
            onClick={onCancel}
            aria-label="Close form"
          >
            <X size={20} />
          </button>
        </div>

        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="task-title">Task title</label>
            <input
              id="task-title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="What do you need to do?"
              maxLength={200}
              autoFocus
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="task-category">Category</label>
            <select
              id="task-category"
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="Personal">Personal</option>
              <option value="Professional">Professional</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="task-due-date">Due date (optional)</label>
            <input
              id="task-due-date"
              name="dueDate"
              type="date"
              value={formData.dueDate}
              onChange={handleChange}
            />
          </div>

          <div className="task-form-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={onCancel}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="primary-button"
              disabled={submitting}
            >
              {submitting
                ? "Saving..."
                : task
                  ? "Save Changes"
                  : "Create Task"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default TaskForm;