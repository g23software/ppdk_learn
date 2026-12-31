import express, { Router } from 'express';
import { MEDIA_MAX_BYTES } from '../../../../shared/contract.js';
import { authenticate, authorize } from '../middleware/auth.js';
import * as admin from '../controllers/admin.controller.js';

const router = Router();
// Every route in this file is admin only.
router.use(authenticate, authorize('admin'));
router.get('/options', admin.options);                 // #12 allowed avatars, categories, audit events
router.get('/users', admin.listUsers);                 // #13
router.post('/users', admin.createUser);               // #14
router.patch('/users/:id', admin.updateUser);          // #15
router.get('/activities', admin.listActivities);       // #16 (all, with the on/off switch)
router.patch('/activities/:id', admin.updateActivity); // #16
router.get('/audit', admin.listAudit);                 // #17
// #22 upload: the request body is the file itself, its type in Content-Type.
const fileBody = express.raw({ type: () => true, limit: Math.max(...Object.values(MEDIA_MAX_BYTES)) });
router.put('/activities/:id/media/:kind', fileBody, admin.saveMedia);   // #22
router.delete('/activities/:id/media/:kind', admin.removeMedia);       // #23
export default router;
