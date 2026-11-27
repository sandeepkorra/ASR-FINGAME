import { Router } from 'express';
import { getAvailableEvents, getLearningReview } from '../controllers/scenarioController.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

router.use(authenticate);

router.get('/available', getAvailableEvents);
router.get('/:id/learning-review', getLearningReview);

export default router;
