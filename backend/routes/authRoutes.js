import { Router } from 'express';
import { registerUser, loginUser, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireDbConnection } from '../middleware/dbMiddleware.js';

const router = Router();

router.post('/register', requireDbConnection, registerUser);
router.post('/login', requireDbConnection, loginUser);
router.get('/me', protect, getMe);

export default router;
