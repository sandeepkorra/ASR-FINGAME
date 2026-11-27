import express from 'express';
import {
  createTeacherScenario,
  getTeacherScenarios,
  getTeacherScenarioById,
  updateTeacherScenario,
  publishTeacherScenario,
  assignTeacherScenario,
} from '../controllers/teacherScenarioController.js';
import { authenticate, authorize } from '../middlewares/auth.js';

const router = express.Router();

// All teacher scenario builder endpoints require Teacher or Admin role
router.use(authenticate, authorize('teacher', 'admin'));

// 7. POST /api/v1/teacher/scenarios - Create custom scenario draft
router.post('/', createTeacherScenario);

// 8. GET /api/v1/teacher/scenarios - List teacher's authored scenarios
router.get('/', getTeacherScenarios);

// 9. GET /api/v1/teacher/scenarios/:id - Get specific scenario details
router.get('/:id', getTeacherScenarioById);

// 10. PATCH /api/v1/teacher/scenarios/:id - Edit draft scenario properties
router.patch('/:id', updateTeacherScenario);

// 11. POST /api/v1/teacher/scenarios/:id/publish - Validate & publish scenario
router.post('/:id/publish', publishTeacherScenario);

// 12. POST /api/v1/teacher/scenarios/:id/assign - Assign scenario to classroom
router.post('/:id/assign', assignTeacherScenario);

export default router;
