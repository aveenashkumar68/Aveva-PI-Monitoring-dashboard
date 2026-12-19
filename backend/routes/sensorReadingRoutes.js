import { Router } from 'express';
import {
  ingestReading,
  getLatestReadings,
  getReadingsByMachine,
} from '../controllers/sensorReadingController.js';

const router = Router();
router.post('/', ingestReading);
router.get('/latest', getLatestReadings);
router.get('/:machineId', getReadingsByMachine);

export default router;
