import { Router } from 'express';
import {
  getAllMachines,
  getMachineById,
  createMachine,
  updateMachine,
} from '../controllers/machineController.js';

const router = Router();
router.get('/', getAllMachines);
router.get('/:id', getMachineById);
router.post('/', createMachine);
router.put('/:id', updateMachine);

export default router;
