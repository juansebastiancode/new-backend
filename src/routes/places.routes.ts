import { Router } from 'express';
import { searchPlaces } from '../controllers/places.controller';

const router = Router();

router.get('/places', searchPlaces);

export default router;
