/// <reference path="./types.d.ts" />
import { Router, type Request, type Response, type NextFunction, type RequestHandler } from 'express';
import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import { z } from 'zod';
import type { Pool } from 'pg';

const SESSION_COOKIE = 'taskpay_session';
const SESSION_DAYS = 30;
const COOKIE_SECURE = process.env.NODE_ENV === 'production';

const registerSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(72),
  displayName: z.string().trim().min(2).max(60),
});
const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(72),
});

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function setSessionCookie(res: Response, token: string) {
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: COOKIE_SECURE,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  });
}

function clearSessionCookie(res: Response) {
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    secure: COOKIE_SECURE,
    sameSite: 'lax',
    path: '/',
  });
}

export function createAuthRouter(pool: Pool | null) {
  const router = Router();

  router.post('/register', async (req, res) => {
    if (!pool) return res.status(503).json({ error: 'DATABASE_NOT_CONFIGURED' });
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });

    const email = parsed.data.email.toLowerCase();
    const displayName = parsed.data.displayName;
    try {
      const passwordHash = await bcrypt.hash(parsed.data.password, 12);
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const inserted = await client.query(
          `INSERT INTO users (email, display_name, password_hash)
           VALUES ($1, $2, $3)
           RETURNING id, email, display_name, role, status, created_at`,
          [email, displayName, passwordHash],
        );
        const user = inserted.rows[0];
        await client.query('INSERT INTO wallets (user_id) VALUES ($1)', [user.id]);

        const token = randomBytes(32).toString('base64url');
        const tokenHash = hashToken(token);
        await client.query(
          'INSERT INTO auth_sessions (user_id, token_hash, expires_at) VALUES ($1, $2, NOW() + INTERVAL \'30 days\')',
          [user.id, tokenHash],
        );
        await client.query('COMMIT');
        setSessionCookie(res, token);
        return res.status(201).json({
          user: { id: user.id, email: user.email, displayName: user.display_name, role: user.role, status: user.status },
          message: 'ACCOUNT_CREATED_EMAIL_VERIFICATION_REQUIRED',
        });
      } catch (error) {
        await client.query('ROLLBACK');
        if ((error as { code?: string }).code === '23505') {
          return res.status(409).json({ error: 'EMAIL_ALREADY_REGISTERED' });
        }
        throw error;
      } finally {
        client.release();
      }
    } catch {
      return res.status(500).json({ error: 'REGISTRATION_FAILED' });
    }
  });

  router.post('/login', async (req, res) => {
    if (!pool) return res.status(503).json({ error: 'DATABASE_NOT_CONFIGURED' });
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });
    try {
      const result = await pool.query(
        'SELECT id, email, display_name, password_hash, role, status FROM users WHERE email = $1',
        [parsed.data.email.toLowerCase()],
      );
      const user = result.rows[0];
      const valid = user?.password_hash
        ? await bcrypt.compare(parsed.data.password, user.password_hash)
        : false;
      if (!valid || user.status !== 'active') {
        return res.status(401).json({ error: 'INVALID_CREDENTIALS' });
      }

      const token = randomBytes(32).toString('base64url');
      await pool.query(
        'INSERT INTO auth_sessions (user_id, token_hash, expires_at) VALUES ($1, $2, NOW() + INTERVAL \'30 days\')',
        [user.id, hashToken(token)],
      );
      setSessionCookie(res, token);
      return res.json({
        user: { id: user.id, email: user.email, displayName: user.display_name, role: user.role, status: user.status },
      });
    } catch {
      return res.status(500).json({ error: 'LOGIN_FAILED' });
    }
  });

  router.get('/me', requireAuth(pool), (req, res) => {
    return res.json({ user: res.locals.user });
  });

  router.post('/logout', async (req, res) => {
    if (pool && req.cookies?.[SESSION_COOKIE]) {
      await pool.query('DELETE FROM auth_sessions WHERE token_hash = $1', [hashToken(req.cookies[SESSION_COOKIE])]).catch(() => undefined);
    }
    clearSessionCookie(res);
    return res.status(204).end();
  });

  return router;
}

export const requireAuth = (pool: Pool | null): RequestHandler => async (req: Request, res: Response, next: NextFunction) => {
  if (!pool) return res.status(503).json({ error: 'DATABASE_NOT_CONFIGURED' });
  const token = req.cookies?.[SESSION_COOKIE];
  if (typeof token !== 'string' || token.length < 40 || token.length > 100) {
    return res.status(401).json({ error: 'AUTHENTICATION_REQUIRED' });
  }
  try {
    const result = await pool.query(
      `SELECT u.id, u.email, u.display_name, u.role, u.status
       FROM auth_sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = $1 AND s.expires_at > NOW()`,
      [hashToken(token)],
    );
    const user = result.rows[0];
    if (!user || user.status !== 'active') {
      clearSessionCookie(res);
      return res.status(401).json({ error: 'AUTHENTICATION_REQUIRED' });
    }
    res.locals.user = {
      id: user.id,
      email: user.email,
      displayName: user.display_name,
      role: user.role,
      status: user.status,
    };
    return next();
  } catch {
    return res.status(500).json({ error: 'AUTHENTICATION_CHECK_FAILED' });
  }
};

export const requireRole = (...roles: string[]): RequestHandler => (_req, res, next) => {
  const user = res.locals.user as { role?: string } | undefined;
  if (!user || !roles.includes(user.role ?? '')) {
    return res.status(403).json({ error: 'FORBIDDEN' });
  }
  return next();
};
