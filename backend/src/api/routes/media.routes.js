import { Router } from 'express';
import * as media from '../../services/media.service.js';

const router = Router();
// #24 public: activity pictures and audio for <img> and <audio> on the tablet.
router.get('/:id/:kind', (req, res) => {
  const file = media.get(req.params.id, req.params.kind);
  res.set({
    'Content-Type': file.mime,
    'Content-Disposition': 'inline',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, max-age=86400',
  });
  res.send(file.data);
});
export default router;
