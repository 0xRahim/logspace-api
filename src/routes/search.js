import { Router }   from 'express';
import db           from '../db/index.js';
import { optionalAuth } from '../middleware/auth.js';
import { formatPost }   from '../lib/postHelpers.js';

const router = Router();

// ── GET /api/search ──────────────────────────────────────────────
// Query params:
//   q            — search string (matches title, content, author name)
//   categories[] — filter to specific categories (multi-value)
//   tags[]       — filter to posts containing these hashtags (multi-value)
//   limit, offset
//
// Supports both ?categories[]=X&categories[]=Y  and  ?categories=X,Y
router.get('/search', optionalAuth, (req, res) => {
  try {
    const { q = '', limit = 20, offset = 0 } = req.query;

    const categories = [].concat(req.query['categories[]'] ?? req.query.categories ?? []).filter(Boolean);
    const tags       = [].concat(req.query['tags[]']       ?? req.query.tags       ?? []).filter(Boolean);

    const lim    = Math.min(Number(limit) || 20, 100);
    const off    = Number(offset) || 0;
    const search = `%${q}%`;

    // ── posts ──
    const postConds  = ['(p.title LIKE ? OR p.content LIKE ? OR u.name LIKE ?)'];
    const postParams = [search, search, search];

    if (categories.length) {
      postConds.push(`p.category IN (${categories.map(() => '?').join(',')})`);
      postParams.push(...categories);
    }

    if (tags.length) {
      postConds.push(`
        p.id IN (
          SELECT ph2.post_id FROM post_hashtags ph2
          JOIN hashtags h2 ON h2.id = ph2.hashtag_id
          WHERE h2.name IN (${tags.map(() => '?').join(',')})
        )
      `);
      postParams.push(...tags);
    }

    const posts = db.prepare(`
      SELECT
        p.*,
        u.username   AS author_username,
        u.name       AS author_name,
        u.avatar_url AS author_avatar,
        GROUP_CONCAT(DISTINCT h.name) AS hashtags_csv
      FROM posts p
      JOIN  users         u  ON u.id        = p.author_id
      LEFT JOIN post_hashtags ph ON ph.post_id = p.id
      LEFT JOIN hashtags      h  ON h.id       = ph.hashtag_id
      WHERE ${postConds.join(' AND ')}
      GROUP BY p.id
      ORDER BY p.created_at DESC
      LIMIT ? OFFSET ?
    `).all(...postParams, lim, off);

    // ── users ──
    const users = db.prepare(`
      SELECT id, username, name, avatar_url, bio, karma, followers_count
      FROM users
      WHERE username LIKE ? OR name LIKE ?
      ORDER BY karma DESC
      LIMIT 10
    `).all(search, search);

    // ── hashtags ──
    const matchedTags = db.prepare(`
      SELECT name, uses_count FROM hashtags
      WHERE name LIKE ?
      ORDER BY uses_count DESC
      LIMIT 10
    `).all(search);

    res.json({
      posts:  posts.map(p => formatPost(p, req.user?.id)),
      users,
      tags:   matchedTags,
      query:  { q, categories, tags },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
