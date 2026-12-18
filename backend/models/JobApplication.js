import mongoose from 'mongoose';

const URL_REGEX = /^https?:\/\/.+/i;

export const APPLICATION_STATUSES = ['Applied', 'Interview', 'Rejected', 'Offered'];
export const JOB_TYPES = ['Full-time', 'Part-time', 'Internship', 'Remote', 'Contract'];

const getDefaultUtcDate = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
};

const jobApplicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      minlength: [1, 'Company name cannot be empty'],
      maxlength: [150, 'Company name cannot exceed 150 characters'],
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      minlength: [1, 'Job title cannot be empty'],
      maxlength: [150, 'Job title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [5000, 'Job description cannot exceed 5000 characters'],
      default: '',
    },
    applicationDate: {
      type: Date,
      required: [true, 'Application date is required'],
      default: getDefaultUtcDate,
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: 'Status must be one of: Applied, Interview, Rejected, Offered',
      },
      default: 'Applied',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [150, 'Job location cannot exceed 150 characters'],
      default: '',
    },
    jobType: {
      type: String,
      enum: {
        values: JOB_TYPES,
        message: 'Job type must be one of: Full-time, Part-time, Internship, Remote, Contract',
      },
      default: 'Full-time',
    },
    jobUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Job URL cannot exceed 500 characters'],
      default: '',
      validate: {
        validator: (value) => !value || URL_REGEX.test(value),
        message: 'Job URL must start with http:// or https://',
      },
    },
    salaryRange: {
      type: String,
      trim: true,
      maxlength: [100, 'Salary range cannot exceed 100 characters'],
      default: '',
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [3000, 'Notes cannot exceed 3000 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

jobApplicationSchema.index({ user: 1, applicationDate: -1 });
jobApplicationSchema.index({ user: 1, status: 1 });
jobApplicationSchema.index({ user: 1, jobType: 1 });
jobApplicationSchema.index({ user: 1, companyName: 1, jobTitle: 1 });

jobApplicationSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const JobApplication = mongoose.model('JobApplication', jobApplicationSchema);

export default JobApplication;
