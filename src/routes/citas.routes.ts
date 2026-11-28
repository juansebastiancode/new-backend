import { Router } from 'express';
import {
  createCita,
  getCitas,
  getCitaById,
  updateCita,
  deleteCita
} from '../controllers/citas.controller';

const router = Router();

router.post('/citas', createCita);
router.get('/citas', getCitas);
router.get('/citas/:id', getCitaById);
router.put('/citas/:id', updateCita);
router.delete('/citas/:id', deleteCita);

export default router;
