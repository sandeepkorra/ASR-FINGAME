import express from 'express';
import {
  getGlobalLeaderboard,
  getClassroomLeaderboard,
} from '../controllers/leaderboardController.js';
import { authenticate } from '../middlewares/auth.js';

const router = express.Router();

// 1. GET /api/v1/leaderboards/global
router.get('/global', authenticate, getGlobalLeaderboard);

// 2. GET /api/v1/leaderboards/classroom/:id
router.get('/classroom/:id', authenticate, getClassroomLeaderboard);

export default router;
