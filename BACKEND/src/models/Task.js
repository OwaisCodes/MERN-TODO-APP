
// import mongoose from "mongoose";
// import { TASK_CATEGORIES } from "../config/constants.js";

// const taskSchema = new mongoose.Schema(
//   {
//     user: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: [true, "Task must belong to a user"],
//       index: true,
//     },

//     title: {
//       type: String,
//       required: [true, "Task title is required"],
//       trim: true,
//       minlength: [1, "Task title cannot be empty"],
//       maxlength: [200, "Task title cannot exceed 200 characters"],
//     },

//     category: {
//       type: String,
//       required: [true, "Task category is required"],
//       enum: {
//         values: TASK_CATEGORIES,
//         message: "Category must be Personal or Professional",
//       },
//     },

//     completed: {
//       type: Boolean,
//       default: false,
//     },

//     dueDate: {
//       type: Date,
//       default: null,
//     },

//     order: {
//       type: Number,
//       required: true,
//       min: [0, "Task order cannot be negative"],
//       default: 0,
//     },
//   },
//   {
//     timestamps: true,
//   }
// );

// // Optimize user-specific task filtering.
// taskSchema.index({
//   user: 1,
//   category: 1,
//   completed: 1,
// });

// // Optimize custom ordering for each user.
// taskSchema.index({
//   user: 1,
//   order: 1,
// });

// // Optimize date-based task sorting.
// taskSchema.index({
//   user: 1,
//   dueDate: 1,
// });

// const Task = mongoose.model("Task", taskSchema);

// export default Task;




import mongoose from "mongoose";
import { TASK_CATEGORIES } from "../config/constants.js";

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      minlength: 1,
      maxlength: 200,
    },
    category: {
      type: String,
      required: true,
      enum: TASK_CATEGORIES,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    order: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
  },
  { timestamps: true }
);

taskSchema.index({ user: 1, category: 1, completed: 1 });
taskSchema.index({ user: 1, order: 1 });
taskSchema.index({ user: 1, dueDate: 1 });

const Task = mongoose.model("Task", taskSchema);

export default Task;
