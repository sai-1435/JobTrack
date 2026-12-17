import { Router } from 'express';
import { getDashboardStats } from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireDbConnection } from '../middleware/dbMiddleware.js';

const router = Router();

router.get('/stats', protect, requireDbConnection, getDashboardStats);

export default router;
