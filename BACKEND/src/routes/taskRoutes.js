
import express from "express";
import ApiError from "../utils/ApiError.js";
import protect from "../middleware/authMiddleware.js";
import validate from "../utils/validate.js";

import {
  createTaskSchema,
  updateTaskSchema,
  taskQuerySchema,
  reorderTasksSchema,
} from "../validators/taskValidator.js";

import {
  create,
  getAll,
  getOne,
  update,
  toggle,
  remove,
  clearCompleted,
  reorder,
  stats,
} from "../controllers/taskController.js";

const router = express.Router();

router.use(protect);

router.get("/stats", stats);
router.delete("/completed", clearCompleted);
router.patch("/reorder", validate(reorderTasksSchema), reorder);

// router
//   .route("/")
//   .post(validate(createTaskSchema), create)
//   .get((req, res, next) => {
//     const result = taskQuerySchema.safeParse(req.query);

//     if (!result.success) {
//       return next(result.error);
//     }

//     req.query = result.data;
//     next();
//   }, getAll);

router
  .route("/")
  .post(validate(createTaskSchema), create)
  .get((req, res, next) => {
    const result = taskQuerySchema.safeParse(req.query);

    if (!result.success) {
      return next(
        new ApiError(
          400,
          "Invalid task filters",
          result.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          }))
        )
      );
    }

    req.validatedQuery = result.data;
    next();
  }, getAll);

router.get("/:id", getOne);
router.put("/:id", validate(updateTaskSchema), update);
router.patch("/:id/toggle", toggle);
router.delete("/:id", remove);

export default router;