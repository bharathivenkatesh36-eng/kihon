# Kihon setup

Needs Node 22+ and PostgreSQL 14+.

## Local
1. Create two databases: `kihon` and `kihon_test`.
2. Copy `.env.example` to `.env` and fill it in. The test database name must differ: **tests delete all its rows**.
3. `npm ci`
4. `npm run db:deploy`, then run it again with `DATABASE_URL` set to the test database.
5. `npm test && npm run lint && npm run build`
6. `npm run dev` and open http://localhost:3000 (not 127.0.0.1).

## Production
Set `DATABASE_URL` and `APP_ORIGIN` (exact https origin), then `npm ci`, `npm run build`, `npm run db:deploy`, `npm start`.
Serve over HTTPS (the session cookie is `Secure`). Behind one reverse proxy set `TRUST_PROXY=1`.

## Existing database from the previous delivery
`npm run db:deploy` adds the new integrity checks. If you applied SQL by hand, first run
`npx prisma migrate resolve --applied 20261223000000_auth_onboarding`.

## Not verified
`prisma migrate deploy` could not run in the audit sandbox (engine download blocked). The SQL files were applied with `psql`.

## Learning Paths migration
`npm run db:deploy` adds two tables and the five paths. It only adds; existing users are untouched.

## Admin access
Register in the app, then run `npm run admin -- you@example.com` (add `--revoke` to undo). There is no web endpoint for this.

## Content migration
`npm run db:deploy` adds the content tables only.
