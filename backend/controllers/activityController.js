import ActivityLog from '../models/ActivityLog.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Get activity logs with pagination
export const getActivityLogs = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 20, action, userId } = req.query;
  const skip = (page - 1) * limit;

  const query = {};
  if (action) {
    query.action = action;
  }
  if (userId) {
    query.userId = userId;
  }

  const logs = await ActivityLog.find(query)
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ timestamp: -1 });

  const total = await ActivityLog.countDocuments(query);

  res.status(200).json({
    success: true,
    data: logs,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit)
    }
  });
});

// Get activity logs for a specific product
export const getProductActivityLogs = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (page - 1) * limit;

  const logs = await ActivityLog.find({ productId: req.params.productId })
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ timestamp: -1 });

  const total = await ActivityLog.countDocuments({ productId: req.params.productId });

  res.status(200).json({
    success: true,
    data: logs,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit)
    }
  });
});

// Get recent activity
export const getRecentActivity = asyncHandler(async (req, res, next) => {
  const { limit = 10 } = req.query;

  const logs = await ActivityLog.find()
    .limit(parseInt(limit))
    .sort({ timestamp: -1 });

  res.status(200).json({
    success: true,
    data: logs
  });
});
