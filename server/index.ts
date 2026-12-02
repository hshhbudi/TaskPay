import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import { createAuthRouter } from './auth.js';
import { createOwnerRouter } from './owner.js';
import { pool } from './db.js';

const app = express();
const port = Number(process.env.API_PORT ?? 4000);
const allowedOrigins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
  credentials: true,
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin not allowed by CORS'));
  },
}));
app.use(express.json({ limit: '32kb' }));
app.use(cookieParser());
app.use(rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: 'draft-7', legacyHeaders: false }));

app.use('/api/auth', createAuthRouter(pool));
app.use('/api/owner', createOwnerRouter(pool));

app.get('/api/health', async (_req, res) => {
  let database: 'connected' | 'not_configured' | 'unavailable' = 'not_configured';
  if (pool) {
    try {
      await pool.query('SELECT 1');
      database = 'connected';
    } catch {
      database = 'unavailable';
    }
  }
  res.status(database === 'unavailable' ? 503 : 200).json({
    ok: database !== 'unavailable',
    service: 'taskpay-api',
    database,
    mode: 'foundation',
  });
});

app.use((_req, res) => {
  res.status(404).json({ error: 'NOT_FOUND' });
});

app.listen(port, () => {
  console.log(`TaskPay API listening on port ${port}`);
});
