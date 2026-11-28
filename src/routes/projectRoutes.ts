import { Router } from 'express';
import { createProject, getProjectsByUser, getProjectById, updateProject, deleteProject } from '../controllers/projectController';

const router = Router();

router.post('/projects', createProject);
router.get('/projects/user/:userId', getProjectsByUser);
router.get('/projects/:projectId', getProjectById);
router.put('/projects/:projectId', updateProject);
router.delete('/projects/:projectId', deleteProject);

export default router;
