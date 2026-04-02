const mongoose = require('mongoose');

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err.statusCode && err.message) {
    return res.status(err.statusCode).json({ message: err.message });
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: 'Invalid id' });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: 'Validation failed', details });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(400).json({ message: `${field} already exists` });
  }

  const status = err.statusCode || err.status || 500;
  const message = status === 500 ? 'Internal server error' : err.message || 'Error';
  if (status === 500 && process.env.NODE_ENV !== 'production') {
    return res.status(status).json({ message, stack: err.stack });
  }
  return res.status(status).json({ message });
}

module.exports = { errorHandler };
