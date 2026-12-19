import { Router } from 'express';
import {
  getAllAlerts,
  getActiveAlerts,
  acknowledgeAlert,
} from '../controllers/alertController.js';

const router = Router();
router.get('/', getAllAlerts);
router.get('/active', getActiveAlerts);
router.patch('/:id/acknowledge', acknowledgeAlert);

export default router;
