export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal server error';
  console.error(err);
  res.status(status).json({
    success: false,
    message,
    ...(envFriendlyDetails(err)),
  });
}

function envFriendlyDetails(err) {
  if (process.env.NODE_ENV === 'production') return {};
  if (err.stack) return { stack: err.stack };
  return {};
}
