export function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function formatDuplicateKeyMessage(err) {
  const keys = Object.keys(err.keyPattern || err.keyValue || {});
  if (keys.includes('email')) {
    return 'Email is already registered';
  }
  if (keys.includes('doctorId') || keys.includes('timeSlot')) {
    return 'This doctor and time slot are already booked';
  }
  if (keys.includes('appointmentNo')) {
    return 'Duplicate appointment number';
  }
  return 'Duplicate value violates unique constraint';
}

export function errorHandler(err, _req, res, _next) {
  if (err?.name === 'ValidationError') {
    const errors = Object.values(err.errors || {}).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: errors.join('; ') || 'Validation failed',
      errors,
    });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || 'resource'} ID format`,
    });
  }

  if (err?.code === 11000) {
    return res.status(409).json({
      success: false,
      message: formatDuplicateKeyMessage(err),
    });
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON request body',
    });
  }

  const statusCode = err?.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 ? 'Internal server error' : err.message,
  });
}
