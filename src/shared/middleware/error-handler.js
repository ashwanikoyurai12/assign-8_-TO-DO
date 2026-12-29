export function errorHandler(error, _req, res, _next) {
  const status = error.status || (error.name === 'ValidationError' ? 400 : 500);
  const safeMessage = status >= 500
    ? 'An unexpected server error occurred'
    : error.message;

  if (status >= 500) console.error(error);

  res.status(status).json({
    error: safeMessage,
    ...(error.details ? { details: error.details } : {})
  });
}