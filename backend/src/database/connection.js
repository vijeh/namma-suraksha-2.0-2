/**
 * SQLite database using better-sqlite3
 * Zero-config, file-based, fully persistent.
 * DB file: backend/data/namma_suraksha.db
 */
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Ensure data directory exists
const DATA_DIR = path.join(__dirname, '../../data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, 'namma_suraksha.db');
const db = new Database(DB_PATH);

// Enable WAL mode for better concurrent performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ─── Schema ──────────────────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    email       TEXT UNIQUE NOT NULL,
    phone       TEXT,
    password    TEXT NOT NULL,
    role        TEXT DEFAULT 'citizen',
    zone        TEXT DEFAULT 'Bengaluru',
    points      INTEGER DEFAULT 0,
    badge       TEXT DEFAULT 'Newcomer',
    avatar      TEXT,
    is_active   INTEGER DEFAULT 1,
    created_at  TEXT DEFAULT (datetime('now')),
    updated_at  TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS reports (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    type        TEXT NOT NULL,
    title       TEXT NOT NULL,
    description TEXT,
    severity    TEXT DEFAULT 'medium',
    status      TEXT DEFAULT 'pending',
    location    TEXT NOT NULL,
    lat         REAL,
    lng         REAL,
    upvotes     INTEGER DEFAULT 0,
    image_url   TEXT,
    user_id     INTEGER REFERENCES users(id),
    user_name   TEXT,
    is_anonymous INTEGER DEFAULT 0,
    created_at  TEXT DEFAULT (datetime('now')),
    updated_at  TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS report_upvotes (
    report_id  INTEGER REFERENCES reports(id),
    user_id    INTEGER REFERENCES users(id),
    PRIMARY KEY (report_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS emergencies (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    sos_id           TEXT UNIQUE,
    type             TEXT DEFAULT 'emergency',
    severity         TEXT DEFAULT 'critical',
    description      TEXT,
    location         TEXT,
    lat              REAL,
    lng              REAL,
    triggered_by     TEXT DEFAULT 'manual',
    status           TEXT DEFAULT 'active',
    user_id          INTEGER REFERENCES users(id),
    user_name        TEXT,
    response_teams   TEXT,
    est_response     TEXT DEFAULT '5-10 minutes',
    resolved_at      TEXT,
    created_at       TEXT DEFAULT (datetime('now')),
    updated_at       TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS pods (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    zone        TEXT NOT NULL,
    leader_id   INTEGER REFERENCES users(id),
    leader_name TEXT,
    description TEXT,
    badge       TEXT DEFAULT 'Bronze',
    score       INTEGER DEFAULT 0,
    created_at  TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS pod_members (
    pod_id      INTEGER REFERENCES pods(id),
    user_id     INTEGER REFERENCES users(id),
    joined_at   TEXT DEFAULT (datetime('now')),
    PRIMARY KEY (pod_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER REFERENCES users(id),
    icon        TEXT DEFAULT '🔔',
    title       TEXT,
    message     TEXT,
    is_read     INTEGER DEFAULT 0,
    created_at  TEXT DEFAULT (datetime('now'))
  );
`);

// ─── Seed admin user if not exists ──────────────────────────────────────────
const bcrypt = require('bcryptjs');
const existingAdmin = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@nammasuraksha.com');
if (!existingAdmin) {
  const hash = bcrypt.hashSync('password', 10);
  db.prepare(`
    INSERT INTO users (name, email, phone, password, role, zone, points, badge)
    VALUES (?,?,?,?,?,?,?,?)
  `).run('Admin User', 'admin@nammasuraksha.com', '+91 98765 43210', hash, 'admin', 'Bengaluru Central', 5000, 'Guardian');
  console.log('✅ Admin user seeded: admin@nammasuraksha.com / password');
}

// ─── Seed default pods if none exist ────────────────────────────────────────
const podCount = db.prepare('SELECT COUNT(*) as c FROM pods').get().c;
if (podCount === 0) {
  const pods = [
    ['Koramangala Safety Pod', 'Koramangala'],
    ['Indiranagar Guardians', 'Indiranagar'],
    ['HSR Safety Network', 'HSR Layout'],
    ['Whitefield Watch', 'Whitefield'],
    ['MG Road Monitors', 'MG Road'],
    ['JP Nagar Protectors', 'JP Nagar'],
  ];
  const ins = db.prepare('INSERT INTO pods (name, zone, badge) VALUES (?,?,?)');
  pods.forEach(([name, zone]) => ins.run(name, zone, 'Bronze'));
  console.log('✅ Default pods seeded');
}

console.log(`✅ SQLite database ready at: ${DB_PATH}`);

// ─── Safe column migration ────────────────────────────────────────────────────
try { db.exec("ALTER TABLE reports ADD COLUMN image_url TEXT"); } catch { }

// ─── Ensure uploads dir exists ────────────────────────────────────────────────
const UPLOADS_DIR = path.join(__dirname, '../../uploads');
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

module.exports = db;
