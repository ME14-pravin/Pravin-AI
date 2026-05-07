export function notFoundHandler(_req, res) {
  res.status(404).json({
    success: false,
    error: {
      code: "NOT_FOUND",
      message: "Route not found."
    }
  });
}

export function errorHandler(err, _req, res, _next) {
  const status = Number.isInteger(err?.status) ? err.status : 500;
  const code = err?.code || "INTERNAL_ERROR";
  const message = err?.message || "Unexpected server error.";

  res.status(status).json({
    success: false,
    error: { code, message }
  });
}
