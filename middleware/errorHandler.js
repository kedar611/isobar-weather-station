// 404 handler: runs when no route matched.
function notFound(req, res, next) {
  const err = new Error(`Page not found: ${req.originalUrl}`);
  err.status = 404;
  next(err);
}

// Centralised error handler (4 arguments = Express error middleware).
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const status = err.status || 500;
  const message = status === 500 && process.env.NODE_ENV === 'production'
    ? 'Something went wrong on the server.'
    : err.message;

  if (status === 500) console.error(err);

  if (req.path === '/api' || req.path.startsWith('/api/')) {
    return res.status(status).json({ error: message });
  }
  res.status(status).render('error', { title: `Error ${status}`, status, message });
}

module.exports = { notFound, errorHandler };
