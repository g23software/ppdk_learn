import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import * as reports from '../controllers/reports.controller.js';

const router = Router();
router.get('/attempts.csv', authenticate, authorize('teacher', 'admin'), reports.attemptsCsv); // #11
export default router;
