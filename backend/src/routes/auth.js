const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database/connection');
const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'namma_suraksha_secret_2026';

// ─── Middleware: verify token ─────────────────────────────────────────────────
const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, error: 'No token provided' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ success: false, error: 'Invalid or expired token' });
  }
};

// POST /api/v1/auth/register
router.post('/register', (req, res) => {
  try {
    const { name, email, password, phone, zone } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ success: false, error: 'name, email and password are required' });

    const exist = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (exist) return res.status(409).json({ success: false, error: 'Email already registered' });

    const hash = bcrypt.hashSync(password, 10);
    const result = db.prepare(
      'INSERT INTO users (name,email,password,phone,zone) VALUES (?,?,?,?,?)'
    ).run(name, email, hash, phone || '', zone || 'Bengaluru');

    const user = db.prepare('SELECT id,name,email,phone,role,zone,points,badge,created_at FROM users WHERE id=?').get(result.lastInsertRowid);
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });

    // welcome notification
    db.prepare('INSERT INTO notifications (user_id,icon,title,message) VALUES (?,?,?,?)').run(user.id, '🎉', 'Welcome!', `Welcome to Namma Suraksha, ${user.name}!`);

    res.status(201).json({ success: true, message: 'Registration successful', data: { user, token } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Registration failed' });
  }
});

// POST /api/v1/auth/login
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, error: 'Email and password required' });

    const user = db.prepare('SELECT * FROM users WHERE email = ? AND is_active = 1').get(email);
    if (!user || !bcrypt.compareSync(password, user.password))
      return res.status(401).json({ success: false, error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    const { password: _, ...safeUser } = user;

    res.json({ success: true, data: { user: safeUser, token } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Login failed' });
  }
});

// GET /api/v1/auth/profile
router.get('/profile', auth, (req, res) => {
  try {
    const user = db.prepare('SELECT id,name,email,phone,role,zone,points,badge,created_at FROM users WHERE id=?').get(req.user.id);
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    res.json({ success: true, data: { user } });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch profile' });
  }
});

// PUT /api/v1/auth/profile
router.put('/profile', auth, (req, res) => {
  try {
    const { name, phone, zone } = req.body;
    db.prepare('UPDATE users SET name=?,phone=?,zone=?,updated_at=datetime("now") WHERE id=?').run(name, phone, zone, req.user.id);
    const user = db.prepare('SELECT id,name,email,phone,role,zone,points,badge,created_at FROM users WHERE id=?').get(req.user.id);
    res.json({ success: true, data: { user } });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to update profile' });
  }
});

module.exports = router;
module.exports.auth = auth;
