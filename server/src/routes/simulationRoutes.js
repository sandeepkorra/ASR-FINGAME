import { Router } from 'express';
import {
  createSimulation,
  getSimulation,
  startSimulation,
  advanceMonth,
  addIncome,
  addExpense,
  updateBudget,
  getSimulationSummary,
} from '../controllers/simulationController.js';
import {
  triggerEvent,
  getEventHistory,
  recordDecision,
} from '../controllers/scenarioController.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

// All simulation endpoints require authentication
router.use(authenticate);

router.post('/', createSimulation);
router.get('/:id', getSimulation);
router.post('/:id/start', startSimulation);
router.post('/:id/advance-month', advanceMonth);
router.post('/:id/income', addIncome);
router.post('/:id/expenses', addExpense);
router.post('/:id/budget', updateBudget);
router.get('/:id/summary', getSimulationSummary);

// Phase 3 Event & Decision Endpoints
router.post('/:id/events/trigger', triggerEvent);
router.get('/:id/events/history', getEventHistory);
router.post('/:id/decisions', recordDecision);

export default router;
