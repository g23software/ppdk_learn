// The Express app without app.listen(), so tests can import it.
import express from 'express';
import cors from 'cors';
import authRoutes from './api/routes/auth.routes.js';
import attemptRoutes from './api/routes/attempts.routes.js';
import activityRoutes from './api/routes/activities.routes.js';
import childrenRoutes from './api/routes/children.routes.js';
import meRoutes from './api/routes/me.routes.js';
import reportRoutes from './api/routes/reports.routes.js';
import adminRoutes from './api/routes/admin.routes.js';
import mediaRoutes from './api/routes/media.routes.js';
import * as audit from './services/audit.service.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '200kb' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));     // #1
app.use('/api/auth', authRoutes);                                     // #2-4
app.use('/api/activities', activityRoutes);                           // #5, #16, #22-23
app.use('/api/attempts', attemptRoutes);                              // #6
app.use('/api/me', meRoutes);                                         // #7
app.use('/api/children', childrenRoutes);                             // #8-10
app.use('/api/reports', reportRoutes);                                // #11
app.use('/api/admin', adminRoutes);                                   // #12-15, #17
app.use('/api/media', mediaRoutes);                                   // #24

// Unknown /api route
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// One place that turns every error into the contract's { error } format.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Body is not valid JSON' });
  const status = err.status || 500;
  if (status === 500) console.error(err);
  // Every refused request is written to the audit log (AD5).
  if (status === 401 || status === 403) {
    const isLogin = req.path.startsWith('/api/auth/');
    const who = req.body?.username ?? (req.body?.childId !== undefined ? `childId ${req.body.childId}` : '');
    audit.record(isLogin ? 'login.failed' : 'access.denied', req.user ?? null,
      `${req.method} ${req.originalUrl}${isLogin && who ? ` (${who})` : ''}: ${err.message}`);
  }
  const body = { error: status === 500 ? 'Server error' : err.message };
  if (err.details) body.details = err.details;
  res.status(status).json(body);
});

export default app;
