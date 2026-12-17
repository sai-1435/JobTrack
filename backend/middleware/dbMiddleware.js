import mongoose from 'mongoose';

/**
 * Ensures MongoDB is connected before executing database-backed handlers.
 */
export const requireDbConnection = (_req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: 'Database service is currently unavailable',
    });
  }
  next();
};
