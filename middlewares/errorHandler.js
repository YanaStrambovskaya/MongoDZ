function errorHandler(err, req, res, next) {
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((err) => {
      return {
        field: err.path,
        message: err.message,
      };
    });
    return res.status(400).json({ message: "Validation failed", errors });
  }
  res
    .status(err.status || 500)
    .json({ message: err.message || "Internal server error" });
}

module.exports = errorHandler;
