import { Router } from 'express';
import { getBySlug, getMine, upsertMine } from '../controllers/agentProfile.controller';

const router = Router();

// Público
router.get('/agents/public/:slug', getBySlug);

// Del dueño
router.get('/agents/me/:ownerKey', getMine);
router.put('/agents/me', upsertMine);

export default router;
