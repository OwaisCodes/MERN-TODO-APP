// import mongoose from "mongoose";
// import ApiError from "../utils/ApiError.js";
// import { env } from "../config/env.js";

// const errorHandler = (err, req, res, next) => {
//   let statusCode = err.statusCode || 500;
//   let message = err.message || "Internal server error";
//   let errors = err.errors || null;

//   // Handle Mongoose validation errors.
//   if (err instanceof mongoose.Error.ValidationError) {
//     statusCode = 400;
//     message = "Validation failed";

//     errors = Object.values(err.errors).map((error) => ({
//       field: error.path,
//       message: error.message,
//     }));
//   }

//   // Handle invalid MongoDB document IDs.
//   if (err instanceof mongoose.Error.CastError) {
//     statusCode = 400;
//     message = "Invalid resource ID";
//     errors = null;
//   }

//   // Handle duplicate MongoDB fields.
//   if (err.code === 11000) {
//     statusCode = 409;
//     message = "A resource with this value already exists";
//     errors = null;
//   }

//   // Avoid exposing internal errors in production.
//   if (statusCode >= 500 && env.NODE_ENV === "production") {
//     message = "Internal server error";
//     errors = null;
//   }

//   if (env.NODE_ENV !== "production") {
//     console.error(err);
//   }

//   res.status(statusCode).json({
//     success: false,
//     message,
//     errors,
//     ...(env.NODE_ENV !== "production" && {
//       stack: err.stack,
//     }),
//   });
// };

// export default errorHandler;



import mongoose from "mongoose";
import { env } from "../config/env.js";

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let errors = err.errors || null;

  // Mongoose validation errors
  if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = "Validation failed";

    errors = Object.values(err.errors).map((error) => ({
      field: error.path,
      message: error.message,
    }));
  }

  // Invalid MongoDB ObjectId
  if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = "Invalid resource ID";
    errors = null;
  }

  // Duplicate MongoDB values, such as an existing email
  if (err.code === 11000) {
    statusCode = 409;
    message = "A resource with this value already exists";
    errors = null;
  }

  // Invalid JSON request body
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    statusCode = 400;
    message = "Invalid JSON request body";
    errors = null;
  }

  // Never expose internal server errors in production
  if (statusCode >= 500 && env.NODE_ENV === "production") {
    message = "Internal server error";
    errors = null;
  }

  if (env.NODE_ENV !== "production") {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors,
    ...(env.NODE_ENV !== "production" && {
      stack: err.stack,
    }),
  });
};

export default errorHandler;