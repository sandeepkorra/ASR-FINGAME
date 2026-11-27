import { Router } from 'express';
import {
  getMyPortfolio,
  addAsset,
  executeTrade,
  getPortfolioHistory,
  createSavingsGoal,
} from '../controllers/portfolioController.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

router.use(authenticate);

router.get('/me', getMyPortfolio);
router.post('/:id/assets', addAsset);
router.post('/:id/trades', executeTrade);
router.get('/:id/history', getPortfolioHistory);
router.post('/:id/savings-goals', createSavingsGoal);

export default router;
