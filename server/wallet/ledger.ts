import type { Pool, PoolClient } from 'pg';

export type WalletAdjustment = {
  userId: string;
  amountCents: number;
  reason: string;
  actorId: string;
  idempotencyKey: string;
};

export type WalletAdjustmentResult = {
  ledgerId: string;
  balanceAfterCents: number;
  duplicate: boolean;
};

/**
 * Applies a signed adjustment in integer minor units (cents).
 * A negative amount deducts funds. All balance changes and ledger writes
 * occur in one database transaction while the wallet row is locked.
 */
export async function adjustWallet(
  pool: Pool,
  input: WalletAdjustment,
): Promise<WalletAdjustmentResult> {
  if (!Number.isSafeInteger(input.amountCents) || input.amountCents === 0) {
    throw new Error('INVALID_AMOUNT');
  }
  if (!input.reason.trim() || !input.actorId.trim() || !input.idempotencyKey.trim()) {
    throw new Error('MISSING_AUDIT_FIELDS');
  }

  const client: PoolClient = await pool.connect();
  try {
    await client.query('BEGIN');

    const prior = await client.query(
      'SELECT id, balance_after_cents FROM wallet_ledger WHERE idempotency_key = $1',
      [input.idempotencyKey],
    );
    if (prior.rowCount) {
      await client.query('COMMIT');
      return {
        ledgerId: String(prior.rows[0].id),
        balanceAfterCents: Number(prior.rows[0].balance_after_cents),
        duplicate: true,
      };
    }

    const wallet = await client.query(
      'SELECT id, available_balance_cents, reserved_balance_cents FROM wallets WHERE user_id = $1 FOR UPDATE',
      [input.userId],
    );
    if (!wallet.rowCount) throw new Error('WALLET_NOT_FOUND');

    const current = Number(wallet.rows[0].available_balance_cents);
    const reserved = Number(wallet.rows[0].reserved_balance_cents);
    const next = current + input.amountCents;

    if (!Number.isSafeInteger(next) || next < 0 || next < reserved) {
      throw new Error('INSUFFICIENT_AVAILABLE_BALANCE');
    }

    await client.query(
      'UPDATE wallets SET available_balance_cents = $1, updated_at = NOW() WHERE id = $2',
      [next, wallet.rows[0].id],
    );

    const inserted = await client.query(
      `INSERT INTO wallet_ledger
        (wallet_id, user_id, amount_cents, balance_after_cents, entry_type,
         reason, actor_id, idempotency_key)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      [
        wallet.rows[0].id,
        input.userId,
        input.amountCents,
        next,
        input.amountCents > 0 ? 'credit' : 'debit',
        input.reason.trim(),
        input.actorId,
        input.idempotencyKey,
      ],
    );

    await client.query('COMMIT');
    return {
      ledgerId: String(inserted.rows[0].id),
      balanceAfterCents: next,
      duplicate: false,
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
