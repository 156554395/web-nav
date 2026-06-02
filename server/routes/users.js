import { Router } from 'express';
import bcrypt from 'bcryptjs';
import db, { logAudit } from '../models/db.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/users/profile
router.get('/profile', (req, res) => {
  const user = db.prepare('SELECT id, username, email, role, status, created_at FROM users WHERE id = ?').get(req.user.id);
  res.json(user);
});

// PUT /api/users/profile
router.put('/profile', (req, res) => {
  const { email } = req.body;
  if (email) {
    db.prepare('UPDATE users SET email = ?, updated_at = datetime("now","localtime") WHERE id = ?').run(email, req.user.id);
  }
  res.json({ message: '更新成功' });
});

// PUT /api/users/password
router.put('/password', (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user.id);
  if (!bcrypt.compareSync(oldPassword, user.password_hash)) return res.status(400).json({ error: '原密码错误' });
  if (newPassword.length < 6) return res.status(400).json({ error: '密码至少6位' });
  const hash = bcrypt.hashSync(newPassword, 10);
  db.prepare('UPDATE users SET password_hash = ?, updated_at = datetime("now","localtime") WHERE id = ?').run(hash, req.user.id);
  res.json({ message: '密码修改成功' });
});

// GET /api/users — list all (superadmin only)
router.get('/', requireRole('superadmin'), (req, res) => {
  const users = db.prepare('SELECT id, username, email, role, status, created_at FROM users ORDER BY id').all();
  res.json(users);
});

// PATCH /api/users/:id/status — enable/disable (superadmin only)
router.patch('/:id/status', requireRole('superadmin'), (req, res) => {
  const { status } = req.body;
  const target = db.prepare('SELECT id, username FROM users WHERE id = ?').get(req.params.id);
  if (!target) return res.status(404).json({ error: '用户不存在' });
  if (target.id === req.user.id) return res.status(400).json({ error: '不能操作自己' });
  db.prepare('UPDATE users SET status = ?, updated_at = datetime("now","localtime") WHERE id = ?').run(status, req.params.id);
  logAudit(status ? 'enable_user' : 'disable_user', req.user.id, 'user', +req.params.id, { target: target.username });
  res.json({ message: status ? '已启用' : '已禁用' });
});

export default router;
