import { Router } from 'express';
import db from '../db/index.js';

const router = Router();

// ── GET /api/categories ──────────────────────────────────────────
router.get('/categories', (_req, res) => {
  try {
    const categories = db
      .prepare('SELECT * FROM categories ORDER BY post_count DESC')
      .all();
    res.json({ categories });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
