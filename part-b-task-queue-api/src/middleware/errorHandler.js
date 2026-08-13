function errorHandler(err, req, res, next) {
  if (err.name === "CastError") {
    return res.status(400).json({ error: "Invalid task id" });
  }

  if (err.name === "ValidationError") {
    return res.status(400).json({ error: err.message });
  }

  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Internal server error" });
}

module.exports = { errorHandler };
