import { Router } from 'express';
import * as auth from '../controllers/auth.controller.js';

const router = Router();
router.get('/children', auth.listChildren);       // #2 public: names + avatars only
router.post('/child-login', auth.childLogin);     // #3
router.post('/staff-login', auth.staffLogin);     // #4
export default router;
