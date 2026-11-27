import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { listQuizzes, categories, getQuiz, getQuestions, submitQuiz } from '../controllers/quiz.js';

const router = Router();
router.use(authMiddleware);
router.get('/', listQuizzes);
router.get('/categories', categories);
router.get('/:id', getQuiz);
router.get('/:id/questions', getQuestions);
router.post('/:id/submit', submitQuiz);
export default router;
