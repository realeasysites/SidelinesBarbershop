const express = require('express');
const db = require('../db');
const { notifyNewMessage } = require('../lib/mailer');

const router = express.Router();

const TOPICS = ['General question', 'Gift cards', 'Team / group cuts', 'Merch', 'Other'];

// Simple per-IP rate limit: 5 messages per 10 minutes.
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

router.post('/messages', (req, res) => {
  const body = req.body || {};
  if (body.website) return res.json({ ok: true }); // honeypot: bots fill this
  if (rateLimited(req.ip)) return res.status(429).json({ error: 'Too many messages. Give us a call instead.' });

  const msg = {
    name: clean(body.name, 80),
    phone: clean(body.phone, 30),
    email: clean(body.email, 120),
    topic: TOPICS.includes(body.topic) ? body.topic : 'General question',
    message: clean(body.message, 2000),
  };

  if (!msg.name) return res.status(400).json({ error: 'Add your name.' });
  if (!msg.phone && !msg.email) return res.status(400).json({ error: 'Add a phone number or email so Josh can get back to you.' });
  if (msg.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(msg.email)) return res.status(400).json({ error: 'That email doesn\'t look right.' });
  if (!msg.message) return res.status(400).json({ error: 'Add a short message.' });

  db.addMessage.run(msg);
  notifyNewMessage(msg);
  res.json({ ok: true });
});

module.exports = router;
