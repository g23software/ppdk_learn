import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import * as children from '../controllers/children.controller.js';

const router = Router();
// Every route in this file is for staff: a teacher sees their class, an admin sees everyone.
router.use(authenticate, authorize('teacher', 'admin'));
router.get('/', children.listChildren);                   // #8
router.get('/:id/attempts', children.listAttempts);       // #9
router.put('/:id/settings', children.updateSettings);     // #10
export default router;
