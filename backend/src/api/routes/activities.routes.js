import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import * as activities from '../controllers/activities.controller.js';

const router = Router();
router.get('/', authenticate, authorize('child', 'teacher', 'admin'), activities.listActivities); // #5
export default router;
