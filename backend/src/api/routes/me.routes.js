import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import * as me from '../controllers/me.controller.js';

const router = Router();
router.get('/rewards', authenticate, authorize('child'), me.getRewards); // #7
export default router;
