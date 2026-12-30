import { Router } from 'express';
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
export default router;
