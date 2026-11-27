import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { myResults, getResult } from '../controllers/results.js';

const router = Router();
router.use(authMiddleware);
router.get('/my-results', myResults);
router.get('/:id', getResult);
export default router;
