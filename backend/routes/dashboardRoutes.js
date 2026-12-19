import { Router } from 'express';
import {
  getSummary,
  getDataSourceStatus,
  setActiveDataSource,
} from '../controllers/dashboardController.js';

const router = Router();
router.get('/dashboard/summary', getSummary);
router.get('/data-sources/status', getDataSourceStatus);
router.post('/data-sources/active', setActiveDataSource);

export default router;
