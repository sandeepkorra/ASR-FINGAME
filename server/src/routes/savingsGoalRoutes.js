import { Router } from 'express';
import { updateSavingsGoal } from '../controllers/portfolioController.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

router.use(authenticate);

router.patch('/:id', updateSavingsGoal);

export default router;
