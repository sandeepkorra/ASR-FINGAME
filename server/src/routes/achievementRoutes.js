import express from 'express';
import { getAchievementsCatalog } from '../controllers/leaderboardController.js';
import { authenticate } from '../middlewares/auth.js';

const router = express.Router();

// 3. GET /api/v1/achievements
router.get('/', authenticate, getAchievementsCatalog);

export default router;
