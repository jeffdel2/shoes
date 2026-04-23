/**
 * 404 Not Found Handler
 */
function notFoundHandler(req, res, next) {
  res.status(404).render('error', {
    title: '404 - Page Not Found',
    error: {
      status: 404,
      message: 'The page you are looking for could not be found.'
    },
    user: req.user || null
  });
}

/**
 * Global Error Handler
 */
function errorHandler(err, req, res, next) {
  // Log error for debugging
  console.error('Error:', err);

  // Set status code
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Something went wrong';

  // Don't expose error details in production
  const isDevelopment = process.env.NODE_ENV === 'development';
  const errorDetails = isDevelopment ? err.stack : null;

  res.status(status).render('error', {
    title: `${status} - Error`,
    error: {
      status,
      message,
      details: errorDetails
    },
    user: req.user || null
  });
}

/**
 * Async error wrapper
 * Wraps async route handlers to catch errors
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = {
  notFoundHandler,
  errorHandler,
  asyncHandler
};
