import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { pool } from '../server/db.js';

async function main() {
  const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
  const password = process.env.OWNER_PASSWORD;
  const displayName = process.env.OWNER_DISPLAY_NAME?.trim() || 'TaskPay Owner';

  if (!pool) throw new Error('DATABASE_URL is required');
  if (!email || !password || password.length < 12 || password.length > 72) {
    throw new Error('Set OWNER_EMAIL and OWNER_PASSWORD (12–72 characters) in the private environment');
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const owners = await client.query("SELECT id FROM users WHERE role IN ('owner', 'admin') LIMIT 1");
    if (owners.rowCount) throw new Error('An owner/admin already exists. Bootstrap is disabled.');
    const hash = await bcrypt.hash(password, 12);
    const inserted = await client.query(
      `INSERT INTO users (email, display_name, password_hash, role, email_verified_at)
       VALUES ($1, $2, $3, 'owner', NOW())
       RETURNING id`,
      [email, displayName, hash],
    );
    await client.query('INSERT INTO wallets (user_id) VALUES ($1)', [inserted.rows[0].id]);
    await client.query('COMMIT');
    process.stdout.write('TaskPay owner account created. Remove OWNER_PASSWORD from the environment now.\\n');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error: unknown) => {
  process.stderr.write((error instanceof Error ? error.message : 'Owner bootstrap failed') + '\\n');
  process.exitCode = 1;
});
