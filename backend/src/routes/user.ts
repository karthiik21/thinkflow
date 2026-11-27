import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { profile, updateProfile, dashboard } from '../controllers/users.js';

const router = Router();
router.use(authMiddleware);
router.get('/profile', profile);
router.put('/profile', updateProfile);
router.get('/dashboard-stats', dashboard);
export default router;
