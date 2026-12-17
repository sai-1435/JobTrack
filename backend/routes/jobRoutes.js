import { Router } from 'express';
import {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
} from '../controllers/jobController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireDbConnection } from '../middleware/dbMiddleware.js';
import { validateObjectId } from '../middleware/validateObjectId.js';

const router = Router();

router.use(protect, requireDbConnection);

router.route('/').post(createJob).get(getJobs);
router
  .route('/:id')
  .all(validateObjectId)
  .get(getJobById)
  .put(updateJob)
  .delete(deleteJob);

export default router;
