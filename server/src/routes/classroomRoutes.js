import express from 'express';
import {
  createClassroom,
  getClassroomById,
  joinClassroom,
  getClassroomStudents,
  createAssignment,
  getClassroomProgress,
} from '../controllers/classroomController.js';
import { authenticate, authorize } from '../middlewares/auth.js';

const router = express.Router();

// 1. POST /api/v1/classrooms - Create classroom (Teacher/Admin only)
router.post('/', authenticate, authorize('teacher', 'admin'), createClassroom);

// 2. GET /api/v1/classrooms/:id - Get classroom details
router.get('/:id', authenticate, getClassroomById);

// 3. POST /api/v1/classrooms/:id/join - Student joins classroom
router.post('/:id/join', authenticate, authorize('student'), joinClassroom);

// 4. GET /api/v1/classrooms/:id/students - List enrolled students (Teacher/Admin only)
router.get('/:id/students', authenticate, authorize('teacher', 'admin'), getClassroomStudents);

// 5. POST /api/v1/classrooms/:id/assignments - Create assignment (Teacher/Admin only)
router.post('/:id/assignments', authenticate, authorize('teacher', 'admin'), createAssignment);

// 6. GET /api/v1/classrooms/:id/progress - View student progress
router.get('/:id/progress', authenticate, getClassroomProgress);

export default router;
