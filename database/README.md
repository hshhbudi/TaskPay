# Database setup

TaskPay's initial schema targets PostgreSQL.

1. Create a PostgreSQL database.
2. Set `DATABASE_URL` in the server environment.
3. Apply `migrations/0001_foundation.sql` with your PostgreSQL migration process or SQL client.
4. Start the API with `npm run dev:server`.

The initial schema includes users, wallets, an append-only wallet ledger, provider event idempotency records, and withdrawal requests.

**Important:** Authentication, authorization middleware, provider signature verification, withdrawal reservation/release workflows, and production migrations/backup procedures are not yet implemented. Do not expose financial operations publicly until those controls and tests are in place.
