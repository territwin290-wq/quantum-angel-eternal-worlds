# QUANTUM LINK Cloudflare Worker

This is a deliberately limited deployment scaffold, not a live messaging or calling service.

## Current behavior

- `GET /health` reports scaffold status.
- `/v1/*` returns HTTP 503 until authentication and protected API handlers exist.
- The `CallRoom` Durable Object rejects all requests until call membership authorization and WebRTC signaling are implemented.
- CORS is only enabled for an explicitly configured `ALLOWED_ORIGIN`.

## Local development

1. Install Node.js 20+.
2. Run `npm install` in this folder.
3. Run `npm run dev`.
4. Check `http://localhost:8787/health`.

## Cloudflare setup

1. Create/sign in to a Cloudflare account.
2. Install Wrangler and authenticate with `npx wrangler login`.
3. Configure the exact production game origin as `ALLOWED_ORIGIN` using a Wrangler variable or secret appropriate to the environment.
4. Review Durable Object billing/limits and deploy to a staging environment first.
5. Create a D1 database, add its real database ID to the Wrangler configuration, and apply `migrations/0001_initial.sql`.
6. Implement QUANTUM ID authentication, abuse controls, and monitored logs before enabling any protected route.
6. Add TURN service credentials as secrets only after selecting and testing a provider.

Never commit account IDs, API tokens, JWT signing keys, database credentials, or TURN credentials. Do not enable production calling by changing a status flag. Complete the authentication, authorization, safety, and release gates in `../docs/QUANTUM_LINK_SERVICE_FOUNDATION.md` first.

## Security boundary

The Worker does not yet authenticate users, persist accounts, send messages, issue call invitations, or carry audio/video. The health response is not proof that those services exist.
