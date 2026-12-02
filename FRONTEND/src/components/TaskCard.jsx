// import { useState } from "react";
// import { CalendarDays, Pencil, Trash2 } from "lucide-react";

// const TaskCard = ({ task, onToggle, onEdit, onDelete }) => {
//   const [busy, setBusy] = useState(false);

//   const dueDate = task.dueDate
//     ? new Date(task.dueDate)
//     : null;

//   const isOverdue =
//     dueDate &&
//     dueDate < new Date(new Date().setHours(0, 0, 0, 0)) &&
//     !task.completed;

//   const runAction = async (action) => {
//     try {
//       setBusy(true);
//       await action(task._id);
//     } catch (error) {
//       console.error("Task action failed:", error);
//     } finally {
//       setBusy(false);
//     }
//   };

//   return (
//     <article className={`task-card ${task.completed ? "completed" : ""}`}>
//       <button
//         type="button"
//         className={`task-checkbox ${task.completed ? "checked" : ""}`}
//         onClick={() => runAction(onToggle)}
//         disabled={busy}
//         aria-label={task.completed ? "Mark pending" : "Mark completed"}
//       >
//         {task.completed ? "✓" : ""}
//       </button>

//       <div className="task-card-content">
//         <h3>{task.title}</h3>

//         <div className="task-meta">
//           <span className={`category-tag ${task.category.toLowerCase()}`}>
//             {task.category}
//           </span>

//           {dueDate && (
//             <span className={`task-date ${isOverdue ? "overdue" : ""}`}>
//               <CalendarDays size={14} />
//               {dueDate.toLocaleDateString()}
//               {isOverdue && " · Overdue"}
//             </span>
//           )}
//         </div>
//       </div>

//       <div className="task-actions">
//         <button
//           type="button"
//           className="icon-button"
//           onClick={() => onEdit(task)}
//           disabled={busy}
//           aria-label="Edit task"
//         >
//           <Pencil size={17} />
//         </button>

//         <button
//           type="button"
//           className="icon-button delete-icon"
//           onClick={() => runAction(onDelete)}
//           disabled={busy}
//           aria-label="Delete task"
//         >
//           <Trash2 size={17} />
//         </button>
//       </div>
//     </article>
//   );
// };

// export default TaskCard;


import { useState } from "react";
import { CalendarDays, Pencil, Trash2, GripVertical } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const TaskCard = ({
  task,
  onToggle,
  onEdit,
  onDelete,
  dragEnabled = false,
}) => {
  const [busy, setBusy] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task._id,
    disabled: !dragEnabled || busy,
  });

  const dueDate = task.dueDate
    ? new Date(task.dueDate)
    : null;

  const isOverdue =
    dueDate &&
    dueDate < new Date(new Date().setHours(0, 0, 0, 0)) &&
    !task.completed;

  // const runAction = async (action) => {
  //   try {
  //     setBusy(true);
  //     await action(task._id);
  //   } catch (error) {
  //     console.error("Task action failed:", error);
  //   } finally {
  //     setBusy(false);
  //   }
  // };

  const runAction = async (action) => {
    try {
      setBusy(true);
      await action(task._id);
    } finally {
      setBusy(false);
    }
  };

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    position: "relative",
    zIndex: isDragging ? 10 : "auto",
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`task-card ${task.completed ? "completed" : ""} ${isDragging ? "dragging" : ""
        }`}
    >
      {dragEnabled && (
        <button
          ref={setActivatorNodeRef}
          type="button"
          className="drag-handle"
          {...attributes}
          {...listeners}
          aria-label={`Reorder ${task.title}`}
          title="Drag to reorder"
        >
          <GripVertical size={19} />
        </button>
      )}

      <button
        type="button"
        className={`task-checkbox ${task.completed ? "checked" : ""}`}
        onClick={() => runAction(onToggle)}
        disabled={busy}
        aria-label={task.completed ? "Mark pending" : "Mark completed"}
      >
        {task.completed ? "✓" : ""}
      </button>

      <div className="task-card-content">
        <h3>{task.title}</h3>

        <div className="task-meta">
          <span className={`category-tag ${task.category.toLowerCase()}`}>
            {task.category}
          </span>

          {dueDate && (
            <span className={`task-date ${isOverdue ? "overdue" : ""}`}>
              <CalendarDays size={14} />
              {dueDate.toLocaleDateString()}
              {isOverdue && " · Overdue"}
            </span>
          )}
        </div>
      </div>

      <div className="task-actions">
        <button
          type="button"
          className="icon-button"
          onClick={() => onEdit(task)}
          disabled={busy}
          aria-label="Edit task"
        >
          <Pencil size={17} />
        </button>

        <button
          type="button"
          className="icon-button delete-icon"
          onClick={() => runAction(onDelete)}
          disabled={busy}
          aria-label="Delete task"
        >
          <Trash2 size={17} />
        </button>
      </div>
    </article>
  );
};

export default TaskCard;