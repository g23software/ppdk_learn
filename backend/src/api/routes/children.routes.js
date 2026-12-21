import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import * as children from '../controllers/children.controller.js';

const router = Router();
// Every route in this file is teacher only.
router.use(authenticate, authorize('teacher'));
router.get('/', children.listChildren);                   // #8
router.get('/:id/attempts', children.listAttempts);       // #9
router.put('/:id/settings', children.updateSettings);     // #10
export default router;
