import mongoose from 'mongoose';

/**
 * Validates that the :id route parameter is a valid MongoDB ObjectId.
 */
export const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid job application ID format',
    });
  }
  next();
};
