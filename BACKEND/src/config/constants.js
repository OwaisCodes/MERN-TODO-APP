
export const TASK_CATEGORIES = Object.freeze([
  "Personal",
  "Professional",
]);

export const TASK_SORT_OPTIONS = Object.freeze([
  "createdAt",
  "dueDate",
  "title",
  "order",
]);

export const TASK_STATUSES = Object.freeze([
  "completed",
  "pending",
]);

export const API_PREFIX = "/api";

export const AUTH_ROUTES = "/auth";

export const TASK_ROUTES = "/tasks";

export const INACTIVITY_TIMEOUT = 15 * 60 * 1000;

export const INACTIVITY_WARNING_DURATION = 60 * 1000;
