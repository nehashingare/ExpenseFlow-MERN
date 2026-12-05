function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Route not found: ${req.originalUrl}`));
}

function errorHandler(err, req, res, next) {
  let status =
    err.status ||
    err.statusCode ||
    (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);
  let message = err.message || "Server error";

  if (err.name === "CastError") {
    status = 400;
    message =
      err.path === "_id"
        ? "Invalid record ID"
        : `Invalid value for ${err.path}`;
  }
  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }
  if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON in request body";
  }
  if (err.code === 11000) {
    status = 409;
    message = "A budget for this category and month already exists.";
  }

  res.status(status).json({ success: false, message });
}

module.exports = { notFound, errorHandler };
