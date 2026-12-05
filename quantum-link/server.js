const crypto = require("node:crypto");
const path = require("node:path");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const argon2 = require("argon2");
const { Pool } = require("pg");
const { z } = require("zod");

const production = process.env.NODE_ENV === "production";
const app = express();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const APP_ORIGIN = process.env.APP_ORIGIN;
const API_PUBLIC_URL = (process.env.API_PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || "http://localhost:3000").replace(/\/$/, "");
const COOKIE = "quantum_session";
const SESSION_DAYS = 30;

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required.");
if (production && !APP_ORIGIN) throw new Error("APP_ORIGIN is required in production.");
if (production && (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM)) throw new Error("Resend API credentials and a verified sender address are required in production.");

app.disable("x-powered-by");
if (production) app.set("trust proxy", 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: "same-site" } }));
app.use(cors({ origin: APP_ORIGIN || true, credentials: true }));
app.use(express.json({ limit: "20kb" }));

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false });
const generalLimiter = rateLimit({ windowMs: 60 * 1000, limit: 90, standardHeaders: "draft-7", legacyHeaders: false });

app.use((req, res, next) => {
  if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    const origin = req.get("origin");
    if (origin && APP_ORIGIN && origin !== APP_ORIGIN) return res.status(403).json({ error: "Request origin not allowed." });
    if (production && !origin) return res.status(403).json({ error: "Origin header required." });
  }
  next();
});
app.use("/api", generalLimiter);

const emailSchema = z.string().trim().email().max(320);
const usernameSchema = z.string().trim().min(3).max(24).regex(/^[A-Za-z0-9_]+$/);
const passwordSchema = z.string().min(12).max(128);
async function sendActionEmail(to, subject, action, token) {
  const url = action === "verify"
    ? API_PUBLIC_URL + "/api/auth/verify?token=" + encodeURIComponent(token)
    : baseUrl() + "/reset-password/?token=" + encodeURIComponent(token);
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM) {
    if (production) throw new Error("Resend email delivery is not configured.");
    console.info("[DEV ONLY] " + subject + ": " + url);
    return;
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + process.env.RESEND_API_KEY,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM,
      to: [to],
      subject,
      text: "Use this one-time link to continue: " + url + "\\nIf you did not request this, you can ignore this email."
    })
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error("Resend email delivery failed:", response.status, detail.slice(0, 500));
    throw new Error("Email delivery failed. Please try again later.");
  }
}

function randomToken() { return crypto.randomBytes(32).toString("base64url"); }
function digest(value) { return crypto.createHash("sha256").update(value).digest("hex"); }
function cookieOptions() {
  return { httpOnly: true, secure: production, sameSite: "lax", path: "/", maxAge: SESSION_DAYS * 86400000 };
}
function baseUrl() { return (APP_ORIGIN || "http://localhost:4173").replace(/\/$/, ""); }
async function sendActionEmail(to, subject, action, token) {
  const url = action === "verify" ? API_PUBLIC_URL + "/api/auth/verify?token=" + encodeURIComponent(token) : baseUrl() + "/reset-password/?token=" + encodeURIComponent(token);
  if (!transporter) {
    if (production) throw new Error("Email delivery is not configured.");
    console.info("[DEV ONLY] " + subject + ": " + url);
    return;
  }
  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to, subject,
    text: "Use this one-time link to continue: " + url + "\nIf you did not request this, you can ignore this email."
  });
}
async function createEmailToken(userId, purpose) {
  const token = randomToken();
  await pool.query("INSERT INTO quantum_email_tokens(user_id, token_hash, purpose, expires_at) VALUES($1,$2,$3,NOW() + INTERVAL '30 minutes')", [userId, digest(token), purpose]);
  return token;
}
async function currentUser(req) {
  const token = req.cookies?.[COOKIE];
  if (!token) return null;
  const result = await pool.query(
    "SELECT u.id, u.username, u.email, u.email_verified_at FROM quantum_sessions s JOIN quantum_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>NOW()",
    [digest(token)]
  );
  return result.rows[0] || null;
}
// Parse cookies without an extra dependency.
app.use((req, _res, next) => {
  req.cookies = Object.fromEntries((req.headers.cookie || "").split(";").map(x => x.trim()).filter(Boolean).map(x => {
    const i=x.indexOf("="); return [x.slice(0,i), decodeURIComponent(x.slice(i+1))];
  }));
  next();
});

app.get("/api/health", (_req, res) => res.json({ service: "QUANTUM LINK", status: "ok", stage: "identity-foundation" }));

app.post("/api/auth/register", authLimiter, async (req, res, next) => {
  try {
    const parsed = z.object({ username: usernameSchema, email: emailSchema, password: passwordSchema }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Enter a username (3–24 letters, numbers or underscores), a valid email and a password of at least 12 characters." });
    const username = parsed.data.username.trim();
    const email = parsed.data.email.trim().toLowerCase();
    const hash = await argon2.hash(parsed.data.password, { type: argon2.argon2id });
    const result = await pool.query(
      "INSERT INTO quantum_users(username,username_normalized,email,email_normalized,password_hash) VALUES($1,LOWER($1),$2,$2,$3) ON CONFLICT DO NOTHING RETURNING id",
      [username, email, hash]
    );
    if (!result.rowCount) return res.status(409).json({ error: "That username or email is already registered." });
    const userId = result.rows[0].id;
    const token = await createEmailToken(userId, "verify_email");
    await sendActionEmail(email, "Verify your QUANTUM ID", "verify", token);
    res.status(202).json({ message: "Account created. Check your email for the verification link before signing in." });
  } catch (err) { next(err); }
});

app.get("/api/auth/verify", authLimiter, async (req, res, next) => {
  try {
    const token = z.string().min(20).safeParse(req.query.token);
    if (!token.success) return res.status(400).json({ error: "Invalid or expired verification link." });
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const found = await client.query("SELECT id,user_id FROM quantum_email_tokens WHERE token_hash=$1 AND purpose='verify_email' AND consumed_at IS NULL AND expires_at>NOW() FOR UPDATE", [digest(token.data)]);
      if (!found.rowCount) { await client.query("ROLLBACK"); return res.status(400).json({ error: "Invalid or expired verification link." }); }
      await client.query("UPDATE quantum_users SET email_verified_at=NOW(), updated_at=NOW() WHERE id=$1", [found.rows[0].user_id]);
      await client.query("UPDATE quantum_email_tokens SET consumed_at=NOW() WHERE user_id=$1 AND purpose='verify_email' AND consumed_at IS NULL", [found.rows[0].user_id]);
      await client.query("COMMIT");
      res.json({ message: "Email verified. You can now sign in to your QUANTUM ID." });
    } catch (e) { await client.query("ROLLBACK"); throw e; } finally { client.release(); }
  } catch (err) { next(err); }
});

app.post("/api/auth/login", authLimiter, async (req, res, next) => {
  try {
    const parsed = z.object({ email: emailSchema, password: z.string().min(1).max(128) }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Enter your email and password." });
    const result = await pool.query("SELECT id,username,email,password_hash,email_verified_at FROM quantum_users WHERE email_normalized=$1", [parsed.data.email.toLowerCase()]);
    const user = result.rows[0];
    if (!user || !(await argon2.verify(user.password_hash, parsed.data.password))) return res.status(401).json({ error: "Email or password is incorrect." });
    if (!user.email_verified_at) return res.status(403).json({ error: "Please verify your email before signing in." });
    const token = randomToken();
    await pool.query("INSERT INTO quantum_sessions(user_id,token_hash,expires_at) VALUES($1,$2,NOW() + INTERVAL '30 days')", [user.id, digest(token)]);
    res.cookie(COOKIE, token, cookieOptions());
    res.json({ user: { id: user.id, username: user.username, email: user.email } });
  } catch (err) { next(err); }
});

app.get("/api/auth/me", async (req, res, next) => {
  try {
    const user = await currentUser(req);
    if (!user) return res.status(401).json({ error: "Not signed in." });
    res.json({ user: { id: user.id, username: user.username, email: user.email, emailVerified: Boolean(user.email_verified_at) } });
  } catch (err) { next(err); }
});

app.post("/api/auth/logout", async (req, res, next) => {
  try {
    const token = req.cookies[COOKIE];
    if (token) await pool.query("DELETE FROM quantum_sessions WHERE token_hash=$1", [digest(token)]);
    res.clearCookie(COOKIE, { httpOnly: true, secure: production, sameSite: "lax", path: "/" });
    res.json({ message: "Signed out." });
  } catch (err) { next(err); }
});

app.post("/api/auth/forgot-password", authLimiter, async (req, res, next) => {
  try {
    const parsed = z.object({ email: emailSchema }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Enter a valid email address." });
    const result = await pool.query("SELECT id,email FROM quantum_users WHERE email_normalized=$1 AND email_verified_at IS NOT NULL", [parsed.data.email.toLowerCase()]);
    if (result.rowCount) {
      const token = await createEmailToken(result.rows[0].id, "reset_password");
      await sendActionEmail(result.rows[0].email, "Reset your QUANTUM ID password", "reset-password", token);
    }
    res.json({ message: "If a verified account exists for that email, password-reset instructions will be sent." });
  } catch (err) { next(err); }
});

app.post("/api/auth/reset-password", authLimiter, async (req, res, next) => {
  try {
    const parsed = z.object({ token: z.string().min(20), password: passwordSchema }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid request. Passwords must be at least 12 characters." });
    const hash = await argon2.hash(parsed.data.password, { type: argon2.argon2id });
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const found = await client.query("SELECT id,user_id FROM quantum_email_tokens WHERE token_hash=$1 AND purpose='reset_password' AND consumed_at IS NULL AND expires_at>NOW() FOR UPDATE", [digest(parsed.data.token)]);
      if (!found.rowCount) { await client.query("ROLLBACK"); return res.status(400).json({ error: "Invalid or expired reset link." }); }
      const userId = found.rows[0].user_id;
      await client.query("UPDATE quantum_users SET password_hash=$1,updated_at=NOW() WHERE id=$2", [hash,userId]);
      await client.query("UPDATE quantum_email_tokens SET consumed_at=NOW() WHERE user_id=$1 AND purpose='reset_password' AND consumed_at IS NULL", [userId]);
      await client.query("DELETE FROM quantum_sessions WHERE user_id=$1", [userId]);
      await client.query("COMMIT");
      res.json({ message: "Password updated. Sign in again with your new password." });
    } catch (e) { await client.query("ROLLBACK"); throw e; } finally { client.release(); }
  } catch (err) { next(err); }
});

app.use(express.static(path.join(__dirname, "public"), { index: "index.html", extensions: ["html"] }));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong. Please try again later." });
});
const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log("QUANTUM LINK API listening on port " + port));
