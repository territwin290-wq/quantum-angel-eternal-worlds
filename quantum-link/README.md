# QUANTUM LINK API foundation

This folder contains the first backend foundation for a standalone QUANTUM LINK service.

## Current scope

- QUANTUM ID registration with unique usernames and email addresses
- Argon2id password hashing
- Email verification tokens
- Sign-in with opaque, hashed server-side sessions in HttpOnly cookies
- Sign-out, account lookup and password-reset flow
- Rate limits on authentication endpoints
- PostgreSQL schema and basic security headers

This is **source code only**. It is not deployed, does not yet have a production database or SMTP credentials, and does not yet provide messaging, voice/video calling, SMS or mobile carrier connectivity.

## Requirements

- Node.js 20+
- PostgreSQL 14+
- SMTP account for verification and password-reset emails

## Local setup

1. Create a PostgreSQL database.
2. Apply the schema: `psql "$DATABASE_URL" -f schema.sql`.
3. Install dependencies: `npm install`.
4. Configure environment variables:
   - `DATABASE_URL`
   - `APP_ORIGIN` (exact browser app origin, for example `http://localhost:4173`)
   - `API_PUBLIC_URL` (public API origin, for example `https://api.quantum.link`)
   - `PORT` (optional, defaults to 3000)
   - `NODE_ENV` (use `development` locally)
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
   - `SMTP_SECURE=true` when using implicit TLS
5. Start with `npm start`.

In development, if SMTP is not configured, verification/reset links are printed to the server console for local testing only. Production startup deliberately refuses to run without SMTP and APP_ORIGIN.

## API

- `GET /api/health`
- `POST /api/auth/register` with `{ "username", "email", "password" }`
- `GET /api/auth/verify?token=...`
- `POST /api/auth/login` with `{ "email", "password" }`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `POST /api/auth/forgot-password` with `{ "email" }`
- `POST /api/auth/reset-password` with `{ "token", "password" }`

Passwords must be 12–128 characters. Usernames are 3–24 letters, numbers or underscores. Verification and reset tokens expire after 30 minutes and are stored only as SHA-256 digests. Session tokens are random, stored as digests and expire after 30 days.

## Production gates before public launch

- Run dependency and security audits; add automated integration tests.
- Configure managed PostgreSQL backups, monitoring and alerting.
- Configure verified SMTP delivery, SPF, DKIM and DMARC.
- Add MFA/passkeys, device/session management, account deletion/export and abuse reporting.
- Add CSRF protection appropriate to the final app/API origin topology.
- Review privacy policy, terms, retention and Canadian privacy requirements.
- Deploy behind HTTPS and test rate limits, email flows, session revocation and recovery. Prefer app/API subdomains under the same registrable domain so secure cookies work reliably; configure `APP_ORIGIN` and `API_PUBLIC_URL` exactly.
- Do not put database, SMTP or signing secrets in the browser, Git repository or game client.

QUANTUM LINK should use reviewed standards and libraries for cryptography. Do not invent a custom encryption protocol.
