import express, { Router } from 'express';
import { MEDIA_MAX_BYTES } from '../../../../shared/contract.js';
import { authenticate, authorize } from '../middleware/auth.js';
import * as activities from '../controllers/activities.controller.js';

const router = Router();
router.get('/', authenticate, authorize('child', 'teacher', 'admin'), activities.listActivities); // #5

// F8 activity content: teachers and admins.
const staff = [authenticate, authorize('teacher', 'admin')];
// The upload body is the file itself, its type in Content-Type.
const fileBody = express.raw({ type: () => true, limit: Math.max(...Object.values(MEDIA_MAX_BYTES)) });
router.patch('/:id', ...staff, activities.updateActivity);                          // #16
router.put('/:id/media/:kind', ...staff, fileBody, activities.saveMedia);           // #22
router.delete('/:id/media/:kind', ...staff, activities.removeMedia);                // #23
export default router;
