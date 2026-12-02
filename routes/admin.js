const path = require('path');
const express = require('express');
const db = require('../db');
const auth = require('../lib/auth');

const router = express.Router();
const ADMIN_DIR = path.join(__dirname, '..', 'public', 'admin');

// Pages
router.get(['/admin', '/admin/'], (req, res) => {
  if (!auth.isAuthed(req)) return res.redirect('/admin/login');
  res.sendFile(path.join(ADMIN_DIR, 'index.html'));
});
router.get('/admin/login', (req, res) => {
  if (auth.isAuthed(req)) return res.redirect('/admin');
  res.sendFile(path.join(ADMIN_DIR, 'login.html'));
});
// Block direct access to the dashboard file itself.
router.get('/admin/index.html', (req, res) => res.redirect('/admin'));

// Auth API
router.get('/api/admin/status', (req, res) => {
  res.json({ configured: auth.passwordConfigured(), signedIn: auth.isAuthed(req) });
});
router.post('/api/admin/login', express.json(), (req, res) => {
  if (!auth.passwordConfigured()) {
    return res.status(503).json({ error: 'Login is turned off until ADMIN_PASSWORD is set on the server.' });
  }
  if (!auth.checkPassword(req.body && req.body.password)) {
    return res.status(401).json({ error: 'Wrong password.' });
  }
  auth.issueCookie(res, req);
  res.json({ ok: true });
});
router.post('/api/admin/logout', (req, res) => {
  auth.clearCookie(res);
  res.json({ ok: true });
});

// Messages API (signed-in only)
router.get('/api/admin/messages', auth.requireAuth, (req, res) => {
  const counts = Object.fromEntries(db.STATUSES.map((s) => [s, 0]));
  db.counts.all().forEach((r) => { counts[r.status] = r.n; });
  res.json({ messages: db.listMessages.all(), counts, statuses: db.STATUSES });
});
router.patch('/api/admin/messages/:id', auth.requireAuth, (req, res) => {
  const status = req.body && req.body.status;
  if (!db.STATUSES.includes(status)) return res.status(400).json({ error: 'Bad status' });
  const r = db.setStatus.run(status, Number(req.params.id));
  if (!r.changes) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});
router.delete('/api/admin/messages/:id', auth.requireAuth, (req, res) => {
  const r = db.deleteMessage.run(Number(req.params.id));
  if (!r.changes) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

module.exports = router;
