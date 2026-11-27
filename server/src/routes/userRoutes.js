import { Router } from 'express';
import { getMe, updateMe } from '../controllers/userController.js';
import { getMyAchievements, getMyPoints } from '../controllers/leaderboardController.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

// All user routes require authentication
router.use(authenticate);

router.get('/me', getMe);
router.patch('/me', updateMe);
router.get('/me/achievements', getMyAchievements);
router.get('/me/points', getMyPoints);

export default router;
