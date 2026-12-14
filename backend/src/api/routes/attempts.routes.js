import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import * as attempts from '../controllers/attempts.controller.js';

const router = Router();
router.post('/batch', authenticate, authorize('child'), attempts.saveBatch); // #6
export default router;
