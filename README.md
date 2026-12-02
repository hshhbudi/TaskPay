# TaskPay

TaskPay is an early-stage rewards platform prototype. The first commit establishes a responsive Arabic/English web interface using React, TypeScript and Vite.

## Current status

- Responsive navy-and-gold UI
- Arabic and English language switch
- Preview pages for overview, tasks, wallet, withdrawals, referrals, profile and owner dashboard
- Demo-only values; no real earnings, provider offers, wallet ledger, authentication, payouts or admin actions are connected
- PostgreSQL foundation for users, wallets, provider events and withdrawal requests
- Transactional wallet adjustment service with idempotency and append-only ledger protection
- Minimal API health endpoint with security headers, CORS allowlist and rate limiting
- No provider partnership or payment route is assumed to be approved

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
```

## Planned implementation stages

1. Complete authentication, email verification and role-based access.
2. Immutable wallet ledger and transaction audit trail.
3. Offer-provider adapters with signed server-to-server postbacks, idempotency, reversals and reconciliation.
4. Country eligibility and provider-specific payout configuration.
5. Withdrawal review and fulfillment workflows, then Android client.

## Security principles

- Never put provider secrets in browser code or `VITE_*` environment variables.
- Never credit a reward before a valid provider confirmation.
- Process provider callbacks idempotently and support reversals.
- Record every wallet change as an append-only ledger transaction with a reason and actor.
- Reserve funds for pending withdrawals and release reservations on rejection.
- Do not enable real-money activity until provider terms, payout routes, compliance and security controls are verified.

See `.env.example` for placeholder server-side environment variable names. No secrets belong in this repository.

## Authentication foundation

The API now includes:
- `POST /api/auth/register` — creates a regular user and an empty wallet.
- `POST /api/auth/login` — verifies a password and issues an opaque, HTTP-only session cookie.
- `GET /api/auth/me` — returns the authenticated user's basic profile.
- `POST /api/auth/logout` — revokes the current session.
- `GET /api/owner/summary` — owner/admin-only overview counts.

Apply both SQL migrations in order before using the auth routes. Registration does not yet send verification email; the response explicitly marks verification as required. Do not treat an unverified account as eligible for offers or withdrawals.

### One-time owner bootstrap

Set `DATABASE_URL`, `OWNER_EMAIL`, and a strong `OWNER_PASSWORD` (12–72 characters) in a private server environment, then run `npm run create:owner` once. The command refuses to run if an owner/admin already exists. Remove the password environment variable after creation. Never commit credentials to GitHub.

This is still a foundation, not production-ready authentication: add email verification, password reset, CSRF protection appropriate to the deployment, session cleanup/rotation, monitoring, and security tests before launch.
