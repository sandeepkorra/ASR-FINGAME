import express from 'express';
import {
  getMyOverview,
  getMyDecisions,
  getMyFinancialHealth,
  getClassroomAnalytics,
  getClassroomReport,
} from '../controllers/analyticsController.js';
import { authenticate, authorize } from '../middlewares/auth.js';

const router = express.Router();

router.use(authenticate);

// 6. GET /api/v1/analytics/me/overview
router.get('/me/overview', getMyOverview);

// 7. GET /api/v1/analytics/me/decisions
router.get('/me/decisions', getMyDecisions);

// 8. GET /api/v1/analytics/me/financial-health
router.get('/me/financial-health', getMyFinancialHealth);

// 9. GET /api/v1/analytics/classrooms/:id (Teacher/Admin only)
router.get('/classrooms/:id', authorize('teacher', 'admin'), getClassroomAnalytics);

// 10. GET /api/v1/analytics/classrooms/:id/report (Teacher/Admin only)
router.get('/classrooms/:id/report', authorize('teacher', 'admin'), getClassroomReport);

export default router;
