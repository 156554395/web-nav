import { Router } from 'express';
import db, { logAudit } from '../models/db.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/categories — public
router.get('/', (req, res) => {
  const list = db.prepare('SELECT * FROM categories ORDER BY sort_order ASC, id ASC').all();
  res.json(list);
});

// POST /api/categories — admin only
router.post('/', authMiddleware, requireRole('superadmin'), (req, res) => {
  const { name, icon, sort_order } = req.body;
  if (!name) return res.status(400).json({ error: '分类名称必填' });
  try {
    const result = db.prepare('INSERT INTO categories (name, icon, sort_order) VALUES (?, ?, ?)').run(name, icon || '🏷️', sort_order || 0);
    logAudit('create_category', req.user.id, 'category', result.lastInsertRowid, { name });
    res.json({ id: result.lastInsertRowid, message: '创建成功' });
  } catch (err) {
    if (err.message.includes('UNIQUE')) return res.status(400).json({ error: '分类已存在' });
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/categories/:id
router.put('/:id', authMiddleware, requireRole('superadmin'), (req, res) => {
  const { name, icon, sort_order } = req.body;
  db.prepare('UPDATE categories SET name=?, icon=?, sort_order=? WHERE id=?').run(name, icon, sort_order, req.params.id);
  logAudit('update_category', req.user.id, 'category', +req.params.id, { name });
  res.json({ message: '更新成功' });
});

// DELETE /api/categories/:id
router.delete('/:id', authMiddleware, requireRole('superadmin'), (req, res) => {
  const urls = db.prepare('SELECT COUNT(*) as c FROM urls WHERE category_id = ?').get(req.params.id).c;
  if (urls > 0) return res.status(400).json({ error: '该分类下有网址，无法删除' });
  db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
  logAudit('delete_category', req.user.id, 'category', +req.params.id);
  res.json({ message: '已删除' });
});

export default router;
