function notFound(req, res, next) {
  const error = new Error(
    `Route ${req.protocol}://${req.get("host")}${req.url} not found`
  );
  error.status = 404;
  next(error);
}

module.exports = notFound;
