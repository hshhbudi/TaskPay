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
