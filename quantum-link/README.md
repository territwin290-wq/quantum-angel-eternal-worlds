# QUANTUM LINK identity service

This folder contains the first deployable identity-service foundation for QUANTUM LINK.

## Included

- QUANTUM ID registration with unique usernames and email addresses
- Argon2id password hashing
- Single-use email verification and password-reset tokens (stored as SHA-256 digests)
- Opaque server-side sessions in HttpOnly cookies
- Sign-in, sign-out, current-account lookup and password recovery
- Authentication rate limits, security headers and origin checks
- PostgreSQL schema and migration runner
- Same-origin web portal for registration, login and password recovery
- Render deployment blueprint

Email delivery uses the Resend HTTPS API. This is an early identity service. It does not yet provide messaging, voice/video calling, SMS, phone numbers or mobile carrier connectivity. The free Render blueprint is suitable for a temporary prototype only, not production accounts or sensitive long-term data. Free services can sleep and free database storage has lifecycle limits. Use a paid, backed-up database and production hosting before inviting real users.

## Deploy a prototype on Render

1. Push this repository to GitHub (the blueprint is `render.yaml`).
2. Sign in to Render and choose **New → Blueprint**.
3. Select `territwin290-wq/quantum-angel-eternal-worlds` and review the services before applying.
4. Render will provision the web service and a free PostgreSQL database for prototype testing.
5. In the `quantum-link-api` service environment, supply the Resend settings:
   - `RESEND_API_KEY`: create a secret API key in your Resend dashboard.
   - `RESEND_FROM`: a sender identity on a domain verified in Resend, for example `QUANTUM LINK <accounts@yourdomain.com>`.
   Verify the sending domain and configure the DNS records Resend provides. Never put the API key in GitHub files or the browser.
6. Wait for the deployment and database migration to complete.
7. Open `https://quantum-link-api.onrender.com/api/health`. A healthy service returns JSON with `status: "ok"`.
8. Open `https://quantum-link-api.onrender.com` to use the registration and sign-in portal.

The blueprint uses a same-origin portal and API so the secure session cookie is first-party. If the service name or Render URL is changed, update `APP_ORIGIN` and `API_PUBLIC_URL` to the exact deployed origin and redeploy.

## Local setup

Requirements: Node.js 20+ and PostgreSQL 14+.

1. Create a PostgreSQL database.
2. Copy `.env.example` to `.env` and fill in local values.
3. Run `npm install`.
4. Run `npm run db:migrate`.
5. Run `npm run check`.
6. Run `npm start` and open `http://localhost:3000`.

In development, when Resend is not configured, verification and reset links are printed to the server console for local testing only. Production startup refuses to run without `RESEND_API_KEY`, `RESEND_FROM` and `APP_ORIGIN`. The backend calls the Resend HTTPS API directly, so no SMTP host, username or password is needed.

## API

- `GET /api/health`
- `POST /api/auth/register` with `{ "username", "email", "password" }`
- `GET /api/auth/verify?token=...`
- `POST /api/auth/login` with `{ "email", "password" }`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `POST /api/auth/forgot-password` with `{ "email" }`
- `POST /api/auth/reset-password` with `{ "token", "password" }`

Passwords must be 12–128 characters. Usernames are 3–24 letters, numbers or underscores. Verification and reset tokens expire after 30 minutes. Session tokens expire after 30 days. Password reset revokes all existing sessions.

## Before public launch

- Use paid managed hosting and database with backups, monitoring and alerting.
- Configure a verified sending domain with SPF, DKIM and DMARC.
- Add automated integration tests, MFA/passkeys, device/session management, account deletion/export and abuse reporting.
- Add robust CSRF protection and review the final origin/cookie topology.
- Complete a security review, privacy policy, terms, retention policy and Canadian privacy-law review.
- Test email delivery, rate limits, verification, session revocation, account recovery, backups and restore.
- Do not put database, Resend API keys or other secrets in the Git repository, browser or game client.
- Use reviewed cryptographic standards and libraries. Do not invent a custom encryption protocol.
