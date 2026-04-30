const express = require("express");
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const multer = require("multer");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const nodemailer = require("nodemailer");
require("dotenv").config();

function parseCookies(req) {
  const list = {};
  const rc = req.headers.cookie;
  if (!rc) return list;
  rc.split(';').forEach((cookie) => {
    const parts = cookie.split('=');
    const key = parts.shift().trim();
    const val = parts.join('=');
    if (key) list[key] = val;
  });
  return list;
}

function getAdminFromReq(req, jwtSecret) {
  const cookies = parseCookies(req);
  const token = cookies['admin_token'];
  if (!token) return null;
  try {
    const payload = jwt.verify(token, jwtSecret);
    if (payload && payload.admin) return payload;
  } catch (e) {
    return null;
  }
  return null;
}

function adminAuth(jwtSecret) {
  return (req, res, next) => {
    const admin = getAdminFromReq(req, jwtSecret);
    if (!admin) {
      return res.redirect('/admin/login');
    }
    next();
  };
}

const app = express();
const PORT = Number(process.env.PORT || 3000);
const JWT_SECRET = process.env.JWT_SECRET || "change_me_in_production";
const UPLOAD_ROOT = path.join(__dirname, "uploads");

const ALLOWED_IMAGE = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);
const ALLOWED_GENERIC = new Set([
  ...ALLOWED_IMAGE,
  "application/zip",
  "application/x-zip-compressed",
  "application/octet-stream",
  "application/pdf",
  "text/plain",
  "application/x-7z-compressed",
  "application/x-rar-compressed",
]);

fs.mkdirSync(UPLOAD_ROOT, { recursive: true });

const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "root",
  database: process.env.DB_NAME || "ctf_platform",
  port: Number(process.env.DB_PORT || 3306),
  waitForConnections: true,
  connectionLimit: 10,
});

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static(UPLOAD_ROOT));
app.use(express.static(path.join(__dirname, "public")));

const uploadStorage = multer.diskStorage({
  destination(req, _file, cb) {
    const folder = req.uploadFolder || "misc";
    const target = path.join(UPLOAD_ROOT, folder);
    fs.mkdirSync(target, { recursive: true });
    cb(null, target);
  },
  filename(_req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase().slice(0, 10);
    cb(null, `${Date.now()}-${crypto.randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage: uploadStorage,
  limits: { fileSize: 30 * 1024 * 1024 },
});

function ensureMime(allowedSet) {
  return (req, res, next) => {
    if (!req.file) return next();
    if (!allowedSet.has(req.file.mimetype)) {
      return res.status(400).json({ error: "Unsupported file type." });
    }
    next();
  };
}

async function createTransporter() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

// Admin authentication helpers for routes (using same JWT secret)
function adminLoginRoutes() {
  // placeholder to keep patch organized
}

// App routes and admin endpoints will be wired after these imports

const { createAuthMiddleware } = require("./backend/middleware/auth");
const { createBadgeService } = require("./backend/services/badges");
const { registerAppRoutes } = require("./backend/routes/appRoutes");

const { auth, authOptional, adminOnly } = createAuthMiddleware(JWT_SECRET);
const badgeService = createBadgeService(db);

registerAppRoutes(app, {
  db,
  bcrypt,
  jwt,
  JWT_SECRET,
  auth,
  authOptional,
  adminOnly,
  upload,
  ensureMime,
  ALLOWED_IMAGE,
  ALLOWED_GENERIC,
  createTransporter,
  ...badgeService,
  path,
});

// Admin login routes (protected or open as per design)
app.get('/admin/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin', 'login.html'));
});

app.post('/admin/login', (req, res) => {
  const { username, password } = req.body || {};
  const adminUser = process.env.ADMIN_USER || 'admin';
  const adminPass = process.env.ADMIN_PASS || 'admin';
  if (username === adminUser && password === adminPass) {
    const token = jwt.sign({ admin: true }, JWT_SECRET, { expiresIn: '1d' });
    res.setHeader('Set-Cookie', [`admin_token=${token}; HttpOnly; Path=/admin; Max-Age=${24 * 60 * 60}`]);
    return res.json({ ok: true, redirect: '/admin' });
  }
  return res.status(401).json({ error: 'Unauthorized' });
});

app.get('/admin/logout', (req, res) => {
  res.setHeader('Set-Cookie', ['admin_token=; HttpOnly; Path=/admin; Max-Age=0']);
  return res.redirect('/admin/login');
});

app.get('/admin', adminAuth(JWT_SECRET), (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin', 'index.html'));
});

app.get('/admin/api/stats', adminAuth(JWT_SECRET), async (req, res) => {
  try {
    const [usersRows] = await db.execute('SELECT COUNT(*) AS count FROM users');
    const [chalRows] = await db.execute('SELECT COUNT(*) AS count FROM challenges');
    const [solvedRows] = await db.execute('SELECT COUNT(*) AS count FROM user_solved_challenges');
    const users = usersRows?.[0]?.count ?? 0;
    const challenges = chalRows?.[0]?.count ?? 0;
    const solved = solvedRows?.[0]?.count ?? 0;
    res.json({ users, challenges, solved, uptime: process.uptime() });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/admin/api/users', adminAuth(JWT_SECRET), async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT id, username, email, last_login FROM users LIMIT 200');
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

async function ensureChallengeColumns() {
  try {
    const databaseName = process.env.DB_NAME || "ctf_platform";
    const [columns] = await db.execute(
      `SELECT COLUMN_NAME FROM information_schema.columns WHERE table_schema = ? AND table_name = 'challenges'`,
      [databaseName]
    );
    const existing = new Set(columns.map((row) => row.COLUMN_NAME));
    const alterParts = [];
    if (!existing.has("title_ru")) alterParts.push("ADD COLUMN title_ru VARCHAR(200) NULL AFTER title");
    if (!existing.has("description_ru")) alterParts.push("ADD COLUMN description_ru TEXT NULL AFTER description");
    if (!existing.has("hint_ru")) alterParts.push("ADD COLUMN hint_ru TEXT NULL AFTER hint");
    if (alterParts.length > 0) {
      await db.execute(`ALTER TABLE challenges ${alterParts.join(", ")}`);
      console.log(`Applied migration for challenges: ${alterParts.length} column(s) added.`);
    }
  } catch (e) {
    console.warn("Challenge columns migration skipped:", e.message);
  }
}

async function ensureUserPresenceColumn() {
  try {
    const databaseName = process.env.DB_NAME || "ctf_platform";
    const [columns] = await db.execute(
      `SELECT COLUMN_NAME FROM information_schema.columns WHERE table_schema = ? AND table_name = 'users' AND column_name = 'last_seen_at'`,
      [databaseName]
    );
    if (!columns.length) {
      await db.execute(`ALTER TABLE users ADD COLUMN last_seen_at DATETIME NULL AFTER last_login`);
      console.log("Applied migration for users: last_seen_at column added.");
    }
  } catch (e) {
    console.warn("User presence column migration skipped:", e.message);
  }
}

async function start() {
  try {
    await db.execute("SELECT 1");
    await ensureChallengeColumns();
    await ensureUserPresenceColumn();
    console.log("Database connected.");
    app.listen(PORT, () => {
      console.log(`CTF platform server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

start();
