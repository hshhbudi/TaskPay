import { Router } from 'express';
import type { Pool } from 'pg';
import { requireAuth, requireRole } from './auth.js';

export function createOwnerRouter(pool: Pool | null) {
  const router = Router();
  router.use(requireAuth(pool), requireRole('owner', 'admin'));

  router.get('/summary', async (_req, res) => {
    if (!pool) return res.status(503).json({ error: 'DATABASE_NOT_CONFIGURED' });
    try {
      const [users, withdrawals, providers] = await Promise.all([
        pool.query('SELECT COUNT(*)::int AS count FROM users'),
        pool.query("SELECT COUNT(*)::int AS count FROM withdrawal_requests WHERE status IN ('pending_review', 'approved', 'in_progress')"),
        pool.query('SELECT COUNT(*)::int AS count FROM provider_events'),
      ]);
      return res.json({
        users: users.rows[0].count,
        openWithdrawals: withdrawals.rows[0].count,
        providerEvents: providers.rows[0].count,
        note: 'Counts only. Financial actions are not enabled in this API foundation.',
      });
    } catch {
      return res.status(500).json({ error: 'OWNER_SUMMARY_UNAVAILABLE' });
    }
  });

  return router;
}
