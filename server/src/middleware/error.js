module.exports = function errorHandler(err, _req, res, _next) {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    message: err.message || 'Internal server error',
    ...(err.errors ? { errors: err.errors } : {}),
  });
};
