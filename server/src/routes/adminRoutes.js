import { Router } from 'express';
import {
  getAdminAuditLogs,
  getAdminDashboard,
  getAdminScenarios,
  getAdminUsers,
  updateAdminScenarioStatus,
  updateAdminUserRole,
  updateAdminUserStatus,
} from '../controllers/adminController.js';
import { authenticate, authorize } from '../middlewares/auth.js';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/users', getAdminUsers);
router.patch('/users/:id/status', updateAdminUserStatus);
router.patch('/users/:id/role', updateAdminUserRole);
router.get('/scenarios', getAdminScenarios);
router.patch('/scenarios/:id/status', updateAdminScenarioStatus);
router.get('/audit-logs', getAdminAuditLogs);

export default router;
