import { Router } from 'express';
import { getScenarioCatalog } from '../controllers/scenarioController.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

router.use(authenticate);

router.get('/catalog', getScenarioCatalog);

export default router;
