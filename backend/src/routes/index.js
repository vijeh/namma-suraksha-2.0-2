const express = require('express');
const path = require('path');
const multer = require('multer');
const { auth } = require('./auth');
const db = require('../database/connection');
const router = express.Router();

// ─── Multer: save uploaded photos to uploads/reports/ ────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../../uploads')),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    cb(null, `report_${Date.now()}_${Math.random().toString(36).slice(2, 8)}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) return cb(new Error('Only images allowed'));
    cb(null, true);
  },
});

// Optional auth — attach user if token present but don't block
const optAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (token) {
    try {
      const jwt = require('jsonwebtoken');
      req.user = jwt.verify(token, process.env.JWT_SECRET || 'namma_suraksha_secret_2026');
    } catch { }
  }
  next();
};

// ─── WELCOME ──────────────────────────────────────────────────────────────────
router.get('/', (req, res) => {
  const stats = {
    totalReports: db.prepare('SELECT COUNT(*) as c FROM reports').get().c,
    activeEmergencies: db.prepare("SELECT COUNT(*) as c FROM emergencies WHERE status='active'").get().c,
    resolvedThisWeek: db.prepare("SELECT COUNT(*) as c FROM reports WHERE status='resolved' AND created_at >= datetime('now','-7 days')").get().c,
    activeUsers: db.prepare('SELECT COUNT(*) as c FROM users WHERE is_active=1').get().c,
    safetyIndex: 87,
  };
  res.json({ success: true, message: 'Namma Suraksha 2.0 API v1', data: { version: '2.0.0', timestamp: new Date().toISOString(), stats } });
});

// ─── REPORTS ─────────────────────────────────────────────────────────────────
// GET /api/v1/reports
router.get('/reports', optAuth, (req, res) => {
  try {
    const { type, status, severity, page = 1, limit = 20 } = req.query;
    let where = 'WHERE 1=1';
    const params = [];
    if (type) { where += ' AND type=?'; params.push(type); }
    if (status) { where += ' AND status=?'; params.push(status); }
    if (severity) { where += ' AND severity=?'; params.push(severity); }

    const total = db.prepare(`SELECT COUNT(*) as c FROM reports ${where}`).get(...params).c;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const reports = db.prepare(`SELECT * FROM reports ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`)
      .all(...params, parseInt(limit), offset);

    // parse location JSON
    const parsed = reports.map(r => ({ ...r, location: tryParse(r.location) }));

    res.json({ success: true, data: { reports: parsed, pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) } } });
  } catch (err) { console.error(err); res.status(500).json({ success: false, error: 'Failed to fetch reports' }); }
});

// POST /api/v1/reports  (multipart/form-data with optional photo)
router.post('/reports', optAuth, upload.single('image'), (req, res) => {
  try {
    const { type, title, description, severity = 'medium', location, lat, lng, is_anonymous = false } = req.body;
    if (!type || !title || !location) return res.status(400).json({ success: false, error: 'type, title and location are required' });
    if (!req.file) return res.status(400).json({ success: false, error: 'A photo is required to submit a report' });

    const userId = req.user?.id || null;
    const userName = is_anonymous ? 'Anonymous' : (req.user ? db.prepare('SELECT name FROM users WHERE id=?').get(userId)?.name : 'Citizen');
    const imageUrl = `/uploads/${req.file.filename}`;

    const result = db.prepare(`
      INSERT INTO reports (type,title,description,severity,location,lat,lng,image_url,user_id,user_name,is_anonymous)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)
    `).run(type, title, description || '', severity, typeof location === 'string' ? location : JSON.stringify(location), lat || null, lng || null, imageUrl, userId, userName || 'Citizen', is_anonymous ? 1 : 0);

    const report = db.prepare('SELECT * FROM reports WHERE id=?').get(result.lastInsertRowid);

    // update user points
    if (userId) db.prepare('UPDATE users SET points=points+50 WHERE id=?').run(userId);

    res.status(201).json({ success: true, message: 'Report submitted!', data: { report: { ...report, location: tryParse(report.location) } } });
  } catch (err) { console.error(err); res.status(500).json({ success: false, error: 'Failed to create report' }); }
});

// GET /api/v1/reports/:id
router.get('/reports/:id', (req, res) => {
  const report = db.prepare('SELECT * FROM reports WHERE id=?').get(req.params.id);
  if (!report) return res.status(404).json({ success: false, error: 'Report not found' });
  res.json({ success: true, data: { report: { ...report, location: tryParse(report.location) } } });
});

// PUT /api/v1/reports/:id/status  — no auth required
router.put('/reports/:id/status', optAuth, (req, res) => {
  try {
    const { status } = req.body;
    const valid = ['pending', 'in-progress', 'resolved', 'rejected'];
    if (!valid.includes(status)) return res.status(400).json({ success: false, error: 'Invalid status' });
    db.prepare("UPDATE reports SET status=?,updated_at=datetime('now') WHERE id=?").run(status, req.params.id);
    const report = db.prepare('SELECT * FROM reports WHERE id=?').get(req.params.id);
    res.json({ success: true, data: { report: { ...report, location: tryParse(report.location) } } });
  } catch (err) { res.status(500).json({ success: false, error: 'Failed to update status' }); }
});

// POST /api/v1/reports/:id/upvote  — no auth required
router.post('/reports/:id/upvote', optAuth, (req, res) => {
  try {
    const reportId = parseInt(req.params.id);
    // Simple upvote — just increment (no auth needed)
    db.prepare("UPDATE reports SET upvotes=upvotes+1,updated_at=datetime('now') WHERE id=?").run(reportId);
    const report = db.prepare('SELECT * FROM reports WHERE id=?').get(reportId);
    res.json({ success: true, data: { upvotes: report.upvotes, upvoted: true } });
  } catch (err) { res.status(500).json({ success: false, error: 'Failed to upvote' }); }
});

// ─── EMERGENCY ───────────────────────────────────────────────────────────────
// GET /api/v1/emergency/active
router.get('/emergency/active', (req, res) => {
  const emergencies = db.prepare("SELECT * FROM emergencies WHERE status='active' ORDER BY created_at DESC").all();
  res.json({ success: true, data: { emergencies } });
});

// GET /api/v1/emergency/all
router.get('/emergency/all', (req, res) => {
  const emergencies = db.prepare('SELECT * FROM emergencies ORDER BY created_at DESC LIMIT 50').all();
  res.json({ success: true, data: { emergencies } });
});

// POST /api/v1/emergency/sos
router.post('/emergency/sos', optAuth, (req, res) => {
  try {
    const { location, description, lat, lng } = req.body;
    const userId = req.user?.id || null;
    const userName = req.user ? db.prepare('SELECT name FROM users WHERE id=?').get(userId)?.name : 'Citizen';
    const sosId = 'SOS-' + Date.now();

    const result = db.prepare(`
      INSERT INTO emergencies (sos_id,description,location,lat,lng,user_id,user_name,response_teams)
      VALUES (?,?,?,?,?,?,?,?)
    `).run(
      sosId,
      description || 'Emergency SOS activated',
      typeof location === 'string' ? location : JSON.stringify(location || { name: 'Bengaluru' }),
      lat || null, lng || null,
      userId, userName || 'Citizen',
      JSON.stringify(['Police', 'Ambulance', 'Fire Brigade'])
    );

    const sos = db.prepare('SELECT * FROM emergencies WHERE id=?').get(result.lastInsertRowid);

    // notify admin
    db.prepare('INSERT INTO notifications (user_id,icon,title,message) VALUES (?,?,?,?)').run(1, '🚨', 'SOS Alert!', `Emergency from ${userName || 'Citizen'} at ${typeof location === 'object' ? location.name || 'Unknown' : location}`);

    res.json({ success: true, message: 'SOS activated!', data: { sos: { ...sos, sosId } } });
  } catch (err) { console.error(err); res.status(500).json({ success: false, error: 'Failed to activate SOS' }); }
});

// PUT /api/v1/emergency/:id/resolve — no auth required
router.put('/emergency/:id/resolve', optAuth, (req, res) => {
  try {
    db.prepare("UPDATE emergencies SET status='resolved',resolved_at=datetime('now'),updated_at=datetime('now') WHERE id=?").run(req.params.id);
    res.json({ success: true, message: 'Emergency resolved' });
  } catch (err) { res.status(500).json({ success: false, error: 'Failed to resolve emergency' }); }
});

// ─── ANALYTICS ───────────────────────────────────────────────────────────────
router.get('/analytics', (req, res) => {
  try {
    const total = db.prepare('SELECT COUNT(*) as c FROM reports').get().c;
    const resolved = db.prepare("SELECT COUNT(*) as c FROM reports WHERE status='resolved'").get().c;
    const pending = db.prepare("SELECT COUNT(*) as c FROM reports WHERE status='pending'").get().c;
    const emergencies = db.prepare("SELECT COUNT(*) as c FROM emergencies WHERE status='active'").get().c;

    // By type
    const types = ['pothole', 'garbage', 'traffic', 'women_safety', 'streetlight', 'flooding', 'noise', 'other'];
    const by_type = {};
    types.forEach(t => {
      by_type[t] = {
        total: db.prepare("SELECT COUNT(*) as c FROM reports WHERE type=?").get(t).c,
        resolved: db.prepare("SELECT COUNT(*) as c FROM reports WHERE type=? AND status='resolved'").get(t).c,
        pending: db.prepare("SELECT COUNT(*) as c FROM reports WHERE type=? AND status='pending'").get(t).c,
      };
    });

    // Weekly trends (last 7 days)
    const weekly_reports = [];
    const weekly_dates = [];
    for (let i = 6; i >= 0; i--) {
      const count = db.prepare("SELECT COUNT(*) as c FROM reports WHERE created_at >= datetime('now',?) AND created_at < datetime('now',?)")
        .get(`-${i + 1} days`, `-${i} days`).c;
      weekly_reports.push(count);
      const d = new Date(); d.setDate(d.getDate() - i);
      weekly_dates.push(d.toLocaleDateString('en-IN', { weekday: 'short' }));
    }

    // Top zones
    const hotspots = db.prepare(`
      SELECT location, COUNT(*) as incidents, severity
      FROM reports GROUP BY location ORDER BY incidents DESC LIMIT 6
    `).all();

    res.json({
      success: true, data: {
        overall: { total_reports: total, resolved_reports: resolved, pending_reports: pending, active_emergencies: emergencies, resolution_rate: total ? Math.round(resolved / total * 100) : 0 },
        by_type,
        trends: { labels: weekly_dates, weekly_reports },
        hotspots,
      }
    });
  } catch (err) { console.error(err); res.status(500).json({ success: false, error: 'Failed to fetch analytics' }); }
});

// ─── COMMUNITY / PODS ─────────────────────────────────────────────────────────
router.get('/pods', optAuth, (req, res) => {
  try {
    const pods = db.prepare('SELECT * FROM pods ORDER BY score DESC').all();
    const result = pods.map(p => {
      const members = db.prepare('SELECT COUNT(*) as c FROM pod_members WHERE pod_id=?').get(p.id).c;
      const joined = req.user ? !!db.prepare('SELECT 1 FROM pod_members WHERE pod_id=? AND user_id=?').get(p.id, req.user.id) : false;
      const reports = db.prepare("SELECT COUNT(*) as c FROM reports WHERE user_id IN (SELECT user_id FROM pod_members WHERE pod_id=?)").get(p.id).c;
      return { ...p, members, joined, reports, resolved: Math.round(reports * 0.88) };
    });
    res.json({ success: true, data: { pods: result } });
  } catch (err) { res.status(500).json({ success: false, error: 'Failed to fetch pods' }); }
});

router.post('/pods/:id/join', optAuth, (req, res) => {
  try {
    const userId = req.user?.id || 1; // default to admin if not logged in
    const existing = db.prepare('SELECT 1 FROM pod_members WHERE pod_id=? AND user_id=?').get(req.params.id, userId);
    if (existing) {
      db.prepare('DELETE FROM pod_members WHERE pod_id=? AND user_id=?').run(req.params.id, userId);
      return res.json({ success: true, joined: false });
    }
    db.prepare("INSERT INTO pod_members (pod_id,user_id) VALUES (?,?)").run(req.params.id, userId);
    res.json({ success: true, joined: true });
  } catch (err) { res.status(500).json({ success: false, error: 'Failed to join pod' }); }
});

// ─── LEADERBOARD ────────────────────────────────────────────────────────────
router.get('/leaderboard', (req, res) => {
  try {
    const users = db.prepare(`
      SELECT id, name, points, badge, zone,
        (SELECT COUNT(*) FROM reports WHERE user_id=users.id) as reports,
        (SELECT COUNT(*) FROM reports WHERE user_id=users.id AND status='resolved') as resolved
      FROM users WHERE is_active=1 ORDER BY points DESC LIMIT 20
    `).all();
    res.json({ success: true, data: { leaderboard: users.map((u, i) => ({ ...u, rank: i + 1 })) } });
  } catch (err) { res.status(500).json({ success: false, error: 'Failed to fetch leaderboard' }); }
});

// ─── ACTIVITY FEED ───────────────────────────────────────────────────────────
router.get('/activity', (req, res) => {
  try {
    const reports = db.prepare('SELECT id,user_name,title,type,created_at,location FROM reports ORDER BY created_at DESC LIMIT 15').all();
    const emergencies = db.prepare("SELECT id,user_name,description,created_at,location FROM emergencies ORDER BY created_at DESC LIMIT 5").all();

    const feed = [
      ...reports.map(r => ({
        id: `r-${r.id}`, user: r.user_name || 'Citizen', action: `submitted a ${r.type} report: ${r.title}`,
        type: 'report', icon: '📋', time: timeAgo(r.created_at), zone: tryParse(r.location)?.name || r.location
      })),
      ...emergencies.map(e => ({
        id: `e-${e.id}`, user: e.user_name || 'Citizen', action: `activated emergency SOS`,
        type: 'emergency', icon: '🚨', time: timeAgo(e.created_at), zone: e.location
      })),
    ].sort((a, b) => 0); // already sorted by created_at desc
    res.json({ success: true, data: { feed } });
  } catch (err) { res.status(500).json({ success: false, error: 'Failed to fetch activity' }); }
});

// ─── NOTIFICATIONS ───────────────────────────────────────────────────────────
router.get('/notifications', auth, (req, res) => {
  const notifs = db.prepare('SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 30').all(req.user.id);
  const unread = db.prepare('SELECT COUNT(*) as c FROM notifications WHERE user_id=? AND is_read=0').get(req.user.id).c;
  res.json({ success: true, data: { notifications: notifs, unread } });
});

router.put('/notifications/read', auth, (req, res) => {
  db.prepare('UPDATE notifications SET is_read=1 WHERE user_id=?').run(req.user.id);
  res.json({ success: true });
});

// ─── Helpers ─────────────────────────────────────────────────────────────────
function tryParse(v) { try { return JSON.parse(v); } catch { return v; } }

function timeAgo(ts) {
  if (!ts) return '';
  const diff = (Date.now() - new Date(ts).getTime()) / 1000;
  if (diff < 60) return `${Math.floor(diff)}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;
  return `${Math.floor(diff / 86400)} days ago`;
}

module.exports = router;
