import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import peopleRouter from './routes/people';
import eprRouter from './routes/epr';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/people', peopleRouter);
app.use('/api/epr', eprRouter);

// 404 fallback
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`🚀 Skynet EPR backend running on http://localhost:${PORT}`);
});

export default app;
