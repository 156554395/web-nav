import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
import fs from 'fs';
const dataDir = path.join(process.cwd(), 'data');
fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, 'nav.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      status INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      icon TEXT DEFAULT '🏷️',
      sort_order INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );
    CREATE TABLE IF NOT EXISTS urls (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      url TEXT NOT NULL,
      description TEXT DEFAULT '',
      category_id INTEGER,
      icon TEXT DEFAULT '',
      tags TEXT DEFAULT '[]',
      status TEXT DEFAULT 'pending',
      submitter_id INTEGER NOT NULL,
      reviewer_id INTEGER,
      review_comment TEXT DEFAULT '',
      reviewed_at TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (category_id) REFERENCES categories(id),
      FOREIGN KEY (submitter_id) REFERENCES users(id),
      FOREIGN KEY (reviewer_id) REFERENCES users(id)
    );
    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT NOT NULL,
      user_id INTEGER,
      target_type TEXT,
      target_id INTEGER,
      detail TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );
  `);

  // Seed default categories
  const count = db.prepare('SELECT COUNT(*) as c FROM categories').get().c;
  if (count === 0) {
    const cats = [
      { name: '常用工具', icon: '🔧', sort_order: 1 },
      { name: '开发资源', icon: '💻', sort_order: 2 },
      { name: '设计素材', icon: '🎨', sort_order: 3 },
      { name: '学习教育', icon: '📚', sort_order: 4 },
      { name: '影音娱乐', icon: '🎬', sort_order: 5 },
      { name: '新闻资讯', icon: '📰', sort_order: 6 },
      { name: '社交平台', icon: '💬', sort_order: 7 },
    ];
    const stmt = db.prepare('INSERT INTO categories (name, icon, sort_order) VALUES (?, ?, ?)');
    for (const c of cats) stmt.run(c.name, c.icon, c.sort_order);
  }
}

export function seedAdmin() {
  const admin = db.prepare("SELECT id FROM users WHERE username = 'admin'").get();
  if (!admin) {
    const hash = bcrypt.hashSync('admin123', 10);
    db.prepare("INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)")
      .run('admin', 'admin@localhost', hash, 'superadmin');
    console.log('✅ Default superadmin created: admin/admin123');
  }
}

export function logAudit(action, userId, targetType, targetId, detail) {
  db.prepare('INSERT INTO audit_logs (action, user_id, target_type, target_id, detail) VALUES (?, ?, ?, ?, ?)')
    .run(action, userId, targetType, targetId, JSON.stringify(detail || ''));
}

export default db;
