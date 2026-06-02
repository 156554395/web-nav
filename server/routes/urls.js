import { Router } from 'express';
import db, { logAudit } from '../models/db.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/urls — public: approved urls only
router.get('/', (req, res) => {
  const { keyword, category_id, page = 1, pageSize = 20, sort = 'created_at', order = 'desc' } = req.query;
  let where = 'WHERE u.status = ?';
  const params = ['approved'];

  if (keyword) { where += ' AND (u.title LIKE ? OR u.url LIKE ? OR u.description LIKE ?)'; params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`); }
  if (category_id) { where += ' AND u.category_id = ?'; params.push(+category_id); }

  const validSorts = ['created_at', 'title'];
  const sortCol = validSorts.includes(sort) ? sort : 'created_at';
  const sortOrder = order === 'asc' ? 'ASC' : 'DESC';

  const total = db.prepare(`SELECT COUNT(*) as c FROM urls u ${where}`).get(...params).c;
  const offset = (+page - 1) * +pageSize;
  const list = db.prepare(
    `SELECT u.*, c.name as category_name, us.username as submitter_name
     FROM urls u
     LEFT JOIN categories c ON u.category_id = c.id
     LEFT JOIN users us ON u.submitter_id = us.id
     ${where} ORDER BY u.${sortCol} ${sortOrder} LIMIT ? OFFSET ?`
  ).all(...params, +pageSize, offset);

  res.json({ list, total, page: +page, pageSize: +pageSize });
});

// GET /api/urls/mine — my submissions (authenticated)
router.get('/mine', authMiddleware, (req, res) => {
  const { page = 1, pageSize = 20 } = req.query;
  const offset = (+page - 1) * +pageSize;
  const total = db.prepare('SELECT COUNT(*) as c FROM urls WHERE submitter_id = ?').get(req.user.id).c;
  const list = db.prepare(
    `SELECT u.*, c.name as category_name
     FROM urls u LEFT JOIN categories c ON u.category_id = c.id
     WHERE u.submitter_id = ? ORDER BY u.created_at DESC LIMIT ? OFFSET ?`
  ).all(req.user.id, +pageSize, offset);
  res.json({ list, total, page: +page, pageSize: +pageSize });
});

// GET /api/urls/:id
router.get('/:id', (req, res) => {
  const u = db.prepare(
    `SELECT u.*, c.name as category_name, us.username as submitter_name, ur.username as reviewer_name
     FROM urls u
     LEFT JOIN categories c ON u.category_id = c.id
     LEFT JOIN users us ON u.submitter_id = us.id
     LEFT JOIN users ur ON u.reviewer_id = ur.id
     WHERE u.id = ?`
  ).get(req.params.id);
  if (!u) return res.status(404).json({ error: '不存在' });
  if (u.status !== 'approved' && (!req.user || (req.user.id !== u.submitter_id && req.user.role !== 'superadmin'))) {
    return res.status(403).json({ error: '无权查看' });
  }
  res.json(u);
});

// POST /api/urls — submit (authenticated)
router.post('/', authMiddleware, (req, res) => {
  try {
    const { title, url, description, category_id, icon, tags } = req.body;
    if (!title || !url) return res.status(400).json({ error: '标题和URL必填' });
    if (title.length > 200) return res.status(400).json({ error: '标题最多200字' });
    if (icon && icon.length > 50) return res.status(400).json({ error: '图标名过长' });

    // URL format check
    try { new URL(url); } catch { return res.status(400).json({ error: 'URL格式不正确' }); }

    // XSS strip
    const cleanTitle = title.replace(/[<>]/g, '');
    const cleanDesc = (description || '').replace(/[<>]/g, '');

    // Duplicate check
    const dup = db.prepare('SELECT id, status FROM urls WHERE url = ? AND status != ?').get(url, 'rejected');
    if (dup) return res.status(409).json({ error: '该URL已存在', existingId: dup.id });

    const result = db.prepare(
      `INSERT INTO urls (title, url, description, category_id, icon, tags, submitter_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(cleanTitle, url, cleanDesc, category_id || null, icon || '', JSON.stringify(tags || []), req.user.id);

    logAudit('submit_url', req.user.id, 'url', result.lastInsertRowid, { title: cleanTitle });
    res.json({ id: result.lastInsertRowid, message: '提交成功，等待审核' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/urls/:id — edit own submission (re-enters pending)
router.put('/:id', authMiddleware, (req, res) => {
  const existing = db.prepare('SELECT * FROM urls WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: '不存在' });
  if (existing.submitter_id !== req.user.id) return res.status(403).json({ error: '只能修改自己的' });

  const { title, url, description, category_id, icon, tags } = req.body;
  if (title) { if (title.length > 200) return res.status(400).json({ error: '标题过长' }); }
  if (url) { try { new URL(url); } catch { return res.status(400).json({ error: 'URL格式错误' }); } }

  const cleanTitle = (title || existing.title).replace(/[<>]/g, '');
  const cleanDesc = (description !== undefined ? description : existing.description).replace(/[<>]/g, '');

  db.prepare(
    `UPDATE urls SET title=?, url=?, description=?, category_id=?, icon=?, tags=?, status='pending', reviewer_id=NULL, review_comment='', reviewed_at=NULL, updated_at=datetime('now','localtime')
     WHERE id=?`
  ).run(cleanTitle, url || existing.url, cleanDesc, category_id ?? existing.category_id, icon ?? existing.icon, JSON.stringify(tags || existing.tags), req.params.id);

  res.json({ message: '修改成功，重新进入审核' });
});

// DELETE /api/urls/:id — delete own
router.delete('/:id', authMiddleware, (req, res) => {
  const existing = db.prepare('SELECT * FROM urls WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: '不存在' });
  if (existing.submitter_id !== req.user.id && req.user.role !== 'superadmin') return res.status(403).json({ error: '无权删除' });
  db.prepare('DELETE FROM urls WHERE id = ?').run(req.params.id);
  logAudit('delete_url', req.user.id, 'url', +req.params.id, { title: existing.title });
  res.json({ message: '已删除' });
});

// GET /api/urls/pending — admin review queue
router.get('/review/pending', authMiddleware, requireRole('superadmin'), (req, res) => {
  const { page = 1, pageSize = 20 } = req.query;
  const offset = (+page - 1) * +pageSize;
  const total = db.prepare('SELECT COUNT(*) as c FROM urls WHERE status = ?').get('pending').c;
  const list = db.prepare(
    `SELECT u.*, c.name as category_name, us.username as submitter_name
     FROM urls u
     LEFT JOIN categories c ON u.category_id = c.id
     LEFT JOIN users us ON u.submitter_id = us.id
     WHERE u.status = 'pending' ORDER BY u.created_at ASC LIMIT ? OFFSET ?`
  ).all(+pageSize, offset);
  res.json({ list, total, page: +page, pageSize: +pageSize });
});

// POST /api/urls/review/:id — approve or reject
router.post('/review/:id', authMiddleware, requireRole('superadmin'), (req, res) => {
  const { action, comment } = req.body;
  const u = db.prepare('SELECT * FROM urls WHERE id = ?').get(req.params.id);
  if (!u) return res.status(404).json({ error: '不存在' });
  if (u.status !== 'pending') return res.status(400).json({ error: '已审核过' });

  const newStatus = action === 'approve' ? 'approved' : 'rejected';
  db.prepare(
    `UPDATE urls SET status=?, reviewer_id=?, review_comment=?, reviewed_at=datetime('now','localtime'), updated_at=datetime('now','localtime') WHERE id=?`
  ).run(newStatus, req.user.id, comment || '', req.params.id);

  logAudit(action === 'approve' ? 'approve_url' : 'reject_url', req.user.id, 'url', +req.params.id, { title: u.title, comment });
  res.json({ message: action === 'approve' ? '已通过' : '已驳回' });
});

export default router;
