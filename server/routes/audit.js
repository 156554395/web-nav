import { Router } from 'express';
import db from '../models/db.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/audit/logs — superadmin only
router.get('/logs', requireRole('superadmin'), (req, res) => {
  const { page = 1, pageSize = 50, action, user_id } = req.query;
  let where = 'WHERE 1=1';
  const params = [];
  if (action) { where += ' AND a.action = ?'; params.push(action); }
  if (user_id) { where += ' AND a.user_id = ?'; params.push(+user_id); }

  const total = db.prepare(`SELECT COUNT(*) as c FROM audit_logs a ${where}`).get(...params).c;
  const offset = (+page - 1) * +pageSize;
  const list = db.prepare(
    `SELECT a.*, u.username
     FROM audit_logs a LEFT JOIN users u ON a.user_id = u.id
     ${where} ORDER BY a.created_at DESC LIMIT ? OFFSET ?`
  ).all(...params, +pageSize, offset);
  res.json({ list, total, page: +page, pageSize: +pageSize });
});

export default router;
