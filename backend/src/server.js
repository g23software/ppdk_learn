import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from './api/routes/auth.routes.js';
import attemptRoutes from './api/routes/attempts.routes.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '200kb' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/attempts', attemptRoutes);

// Unknown /api route
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// One place that turns every error into the contract's { error } format.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Body is not valid JSON' });
  const status = err.status || 500;
  if (status === 500) console.error(err);
  const body = { error: status === 500 ? 'Server error' : err.message };
  if (err.details) body.details = err.details;
  res.status(status).json(body);
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
