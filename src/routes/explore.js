import { Router }   from 'express';
import db           from '../db/index.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { formatPost } from '../lib/postHelpers.js';

const router = Router();

// ── GET /api/explore/trending ────────────────────────────────────
// Returns: top categories, top hashtags, suggested users to follow
router.get('/explore/trending', optionalAuth, (req, res) => {
  try {
    const categories = db.prepare(
      'SELECT name, post_count FROM categories ORDER BY post_count DESC LIMIT 10'
    ).all();

    const hashtags = db.prepare(
      'SELECT name, uses_count FROM hashtags ORDER BY uses_count DESC LIMIT 10'
    ).all();

    // Suggest accounts the current user doesn't already follow
    const suggestedUsers = req.user
      ? db.prepare(`
          SELECT id, username, name, avatar_url, bio, karma, followers_count
          FROM users
          WHERE id != ?
            AND id NOT IN (SELECT following_id FROM follows WHERE follower_id = ?)
          ORDER BY karma DESC, followers_count DESC
          LIMIT 5
        `).all(req.user.id, req.user.id)
      : db.prepare(`
          SELECT id, username, name, avatar_url, bio, karma, followers_count
          FROM users
          ORDER BY karma DESC, followers_count DESC
          LIMIT 5
        `).all();

    res.json({ categories, hashtags, suggested_users: suggestedUsers });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── GET /api/saved ───────────────────────────────────────────────
// Authenticated user's bookmarked posts, newest saves first
router.get('/saved', requireAuth, (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;
    const lim = Math.min(Number(limit) || 20, 100);
    const off = Number(offset) || 0;

    const posts = db.prepare(`
      SELECT
        p.*,
        u.username   AS author_username,
        u.name       AS author_name,
        u.avatar_url AS author_avatar,
        GROUP_CONCAT(DISTINCT h.name) AS hashtags_csv
      FROM saves s
      JOIN  posts p  ON p.id  = s.post_id
      JOIN  users u  ON u.id  = p.author_id
      LEFT JOIN post_hashtags ph ON ph.post_id  = p.id
      LEFT JOIN hashtags      h  ON h.id        = ph.hashtag_id
      WHERE s.user_id = ?
      GROUP BY p.id
      ORDER BY s.created_at DESC
      LIMIT ? OFFSET ?
    `).all(req.user.id, lim, off);

    const { total } = db
      .prepare('SELECT COUNT(*) AS total FROM saves WHERE user_id = ?')
      .get(req.user.id);

    res.json({
      posts: posts.map(p => formatPost(p, req.user.id)),
      total,
      limit: lim,
      offset: off,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── POST /api/user/export ────────────────────────────────────────
// Returns a full JSON data package as a downloadable attachment
router.post('/user/export', requireAuth, (req, res) => {
  try {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    const { password_hash, ...safeUser } = user;

    const hydrateMedia = rows =>
      rows.map(p => ({ ...p, media_urls: JSON.parse(p.media_urls || '[]') }));

    const data = {
      exported_at: new Date().toISOString(),
      user:        safeUser,
      posts:       hydrateMedia(db.prepare('SELECT * FROM posts WHERE author_id = ?').all(req.user.id)),
      liked_posts: hydrateMedia(
        db.prepare('SELECT p.* FROM likes l JOIN posts p ON p.id = l.post_id WHERE l.user_id = ?').all(req.user.id)
      ),
      saved_posts: hydrateMedia(
        db.prepare('SELECT p.* FROM saves s JOIN posts p ON p.id = s.post_id WHERE s.user_id = ?').all(req.user.id)
      ),
      following: db.prepare(`
        SELECT u.id, u.username, u.name
        FROM follows f JOIN users u ON u.id = f.following_id
        WHERE f.follower_id = ?
      `).all(req.user.id),
      followers: db.prepare(`
        SELECT u.id, u.username, u.name
        FROM follows f JOIN users u ON u.id = f.follower_id
        WHERE f.following_id = ?
      `).all(req.user.id),
    };

    res
      .setHeader('Content-Disposition', `attachment; filename="logspace-export-${user.username}.json"`)
      .json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
