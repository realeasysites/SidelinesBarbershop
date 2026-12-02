const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'sidelines.db');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT NOT NULL,
    phone      TEXT,
    email      TEXT,
    topic      TEXT NOT NULL DEFAULT 'General question',
    message    TEXT NOT NULL,
    status     TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

const STATUSES = ['new', 'replied', 'done'];

module.exports = {
  STATUSES,
  addMessage: db.prepare(
    `INSERT INTO messages (name, phone, email, topic, message) VALUES (@name, @phone, @email, @topic, @message)`
  ),
  listMessages: db.prepare(`SELECT * FROM messages ORDER BY datetime(created_at) DESC, id DESC`),
  setStatus: db.prepare(`UPDATE messages SET status = ? WHERE id = ?`),
  deleteMessage: db.prepare(`DELETE FROM messages WHERE id = ?`),
  counts: db.prepare(`SELECT status, COUNT(*) AS n FROM messages GROUP BY status`),
};
