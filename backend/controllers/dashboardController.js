import mongoose from 'mongoose';
import JobApplication, {
  APPLICATION_STATUSES,
  JOB_TYPES,
} from '../models/JobApplication.js';

const MONTH_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const buildRecentMonths = (count = 6) => {
  const months = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const year = d.getUTCFullYear();
    const month = String(d.getUTCMonth() + 1).padStart(2, '0');
    months.push({
      month: `${year}-${month}`,
      label: MONTH_FORMATTER.format(d),
    });
  }
  return months;
};

/**
 * @desc    Get dashboard statistics aggregated from MongoDB for the logged-in user
 * @route   GET /api/dashboard/stats
 * @access  Private
 */
export const getDashboardStats = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);
    const recentMonths = buildRecentMonths(6);
    const earliestMonthParts = recentMonths[0].month.split('-');
    const windowStart = new Date(
      Date.UTC(Number(earliestMonthParts[0]), Number(earliestMonthParts[1]) - 1, 1)
    );

    const [statusCountsRaw, jobTypeCountsRaw, monthlyRaw, recentApplications] =
      await Promise.all([
        JobApplication.aggregate([
          { $match: { user: userId } },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
        JobApplication.aggregate([
          { $match: { user: userId } },
          { $group: { _id: '$jobType', count: { $sum: 1 } } },
        ]),
        JobApplication.aggregate([
          {
            $match: {
              user: userId,
              applicationDate: { $gte: windowStart },
            },
          },
          {
            $group: {
              _id: {
                $dateToString: {
                  format: '%Y-%m',
                  date: '$applicationDate',
                  timezone: 'UTC',
                },
              },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ]),
        JobApplication.find({ user: userId })
          .sort({ applicationDate: -1, createdAt: -1 })
          .limit(5),
      ]);

    const statusMap = new Map(statusCountsRaw.map((entry) => [entry._id, entry.count]));
    const statusDistribution = APPLICATION_STATUSES.map((status) => ({
      status,
      count: statusMap.get(status) || 0,
    }));

    const applied = statusMap.get('Applied') || 0;
    const interview = statusMap.get('Interview') || 0;
    const offered = statusMap.get('Offered') || 0;
    const rejected = statusMap.get('Rejected') || 0;
    const total = applied + interview + offered + rejected;

    const jobTypeMap = new Map(jobTypeCountsRaw.map((entry) => [entry._id, entry.count]));
    const jobTypeDistribution = JOB_TYPES.map((jobType) => ({
      jobType,
      count: jobTypeMap.get(jobType) || 0,
    }));

    const monthlyMap = new Map(monthlyRaw.map((entry) => [entry._id, entry.count]));
    const monthlyActivity = recentMonths.map((item) => ({
      month: item.month,
      label: item.label,
      count: monthlyMap.get(item.month) || 0,
    }));

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          total,
          applied,
          interview,
          offered,
          rejected,
        },
        statusDistribution,
        jobTypeDistribution,
        monthlyActivity,
        recentApplications,
      },
    });
  } catch (error) {
    next(error);
  }
};
