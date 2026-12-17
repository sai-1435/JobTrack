import JobApplication, {
  APPLICATION_STATUSES,
  JOB_TYPES,
} from '../models/JobApplication.js';
import { validateJobApplicationInput } from '../utils/validators.js';

const ALLOWED_SORT_FIELDS = ['applicationDate', 'createdAt', 'companyName'];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const findOwnedJob = async (jobId, userId) => {
  const job = await JobApplication.findById(jobId);

  if (!job) {
    return { errorStatus: 404, errorMessage: 'Job application not found' };
  }

  if (job.user.toString() !== userId.toString()) {
    return {
      errorStatus: 403,
      errorMessage: 'Access denied: you do not have permission to access this application',
    };
  }

  return { job };
};

/**
 * @desc    Create a new job application for the logged-in user
 * @route   POST /api/jobs
 * @access  Private
 */
export const createJob = async (req, res, next) => {
  try {
    const validation = validateJobApplicationInput(req.body, { isUpdate: false });

    if (!validation.isValid) {
      const firstError = Object.values(validation.errors)[0];
      return res.status(400).json({
        success: false,
        message: firstError || 'Invalid job application data',
        errors: validation.errors,
      });
    }

    const job = await JobApplication.create({
      ...validation.sanitized,
      user: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: 'Job application created successfully',
      data: job,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get paginated, filtered, sorted job applications for the logged-in user
 * @route   GET /api/jobs
 * @access  Private
 */
export const getJobs = async (req, res, next) => {
  try {
    const {
      search = '',
      status = '',
      jobType = '',
      sortBy = 'applicationDate',
      order = 'desc',
      page = '1',
      limit = '10',
    } = req.query;

    const filter = { user: req.user._id };

    const trimmedSearch = typeof search === 'string' ? search.trim().slice(0, 100) : '';
    if (trimmedSearch) {
      const regex = new RegExp(escapeRegex(trimmedSearch), 'i');
      filter.$or = [{ companyName: regex }, { jobTitle: regex }];
    }

    const trimmedStatus = typeof status === 'string' ? status.trim() : '';
    if (trimmedStatus && trimmedStatus.toLowerCase() !== 'all') {
      if (!APPLICATION_STATUSES.includes(trimmedStatus)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status filter. Allowed values: ${APPLICATION_STATUSES.join(', ')}`,
        });
      }
      filter.status = trimmedStatus;
    }

    const trimmedJobType = typeof jobType === 'string' ? jobType.trim() : '';
    if (trimmedJobType && trimmedJobType.toLowerCase() !== 'all') {
      if (!JOB_TYPES.includes(trimmedJobType)) {
        return res.status(400).json({
          success: false,
          message: `Invalid jobType filter. Allowed values: ${JOB_TYPES.join(', ')}`,
        });
      }
      filter.jobType = trimmedJobType;
    }

    const sortField = ALLOWED_SORT_FIELDS.includes(String(sortBy))
      ? String(sortBy)
      : 'applicationDate';
    const sortDirection = String(order).toLowerCase() === 'asc' ? 1 : -1;
    const sortOptions = { [sortField]: sortDirection, createdAt: -1 };

    const parsedPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 10));
    const skip = (parsedPage - 1) * parsedLimit;

    const [jobs, total] = await Promise.all([
      JobApplication.find(filter).sort(sortOptions).skip(skip).limit(parsedLimit),
      JobApplication.countDocuments(filter),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / parsedLimit));

    return res.status(200).json({
      success: true,
      data: jobs,
      pagination: {
        total,
        page: parsedPage,
        limit: parsedLimit,
        totalPages,
        hasNextPage: parsedPage < totalPages,
        hasPrevPage: parsedPage > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single job application owned by the logged-in user
 * @route   GET /api/jobs/:id
 * @access  Private
 */
export const getJobById = async (req, res, next) => {
  try {
    const { job, errorStatus, errorMessage } = await findOwnedJob(
      req.params.id,
      req.user._id
    );

    if (errorStatus) {
      return res.status(errorStatus).json({
        success: false,
        message: errorMessage,
      });
    }

    return res.status(200).json({
      success: true,
      data: job,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a job application owned by the logged-in user
 * @route   PUT /api/jobs/:id
 * @access  Private
 */
export const updateJob = async (req, res, next) => {
  try {
    const { job, errorStatus, errorMessage } = await findOwnedJob(
      req.params.id,
      req.user._id
    );

    if (errorStatus) {
      return res.status(errorStatus).json({
        success: false,
        message: errorMessage,
      });
    }

    const validation = validateJobApplicationInput(req.body, { isUpdate: true });

    if (!validation.isValid) {
      const firstError = Object.values(validation.errors)[0];
      return res.status(400).json({
        success: false,
        message: firstError || 'Invalid update payload',
        errors: validation.errors,
      });
    }

    if (Object.keys(validation.sanitized).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields provided for update',
      });
    }

    Object.assign(job, validation.sanitized);
    const updatedJob = await job.save();

    return res.status(200).json({
      success: true,
      message: 'Job application updated successfully',
      data: updatedJob,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a job application owned by the logged-in user
 * @route   DELETE /api/jobs/:id
 * @access  Private
 */
export const deleteJob = async (req, res, next) => {
  try {
    const { job, errorStatus, errorMessage } = await findOwnedJob(
      req.params.id,
      req.user._id
    );

    if (errorStatus) {
      return res.status(errorStatus).json({
        success: false,
        message: errorMessage,
      });
    }

    await job.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Job application deleted successfully',
      data: { _id: req.params.id },
    });
  } catch (error) {
    next(error);
  }
};
