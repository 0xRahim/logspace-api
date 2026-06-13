import { Router }     from 'express';
import { randomUUID } from 'crypto';
import db             from '../db/index.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { buildPostQuery, formatPost, syncHashtags } from '../lib/postHelpers.js';

const router = Router();

// ── GET /api/posts ───────────────────────────────────────────────
// Query params: category, type, sort (latest|hot|rising|top),
//               author_id, tab (posts|replies|media), limit, offset
router.get('/', optionalAuth, (req, res) => {
  try {
    const {
      category, type, sort = 'latest',
      author_id, tab, limit = 20, offset = 0,
    } = req.query;

    const conds  = [];
    const params = [];

    // tab controls post scope (used by profile page)
    if      (tab === 'replies') conds.push('p.parent_id IS NOT NULL');
    else if (tab === 'media')   conds.push("p.type IN ('image','gallery','video')");
    else                        conds.push('p.parent_id IS NULL');   // default: top-level

    if (category)  { conds.push('p.category = ?');  params.push(category); }
    if (type)      { conds.push('p.type = ?');       params.push(type); }
    if (author_id) { conds.push('p.author_id = ?');  params.push(author_id); }

    const ORDER_MAP = {
      hot:    '(p.likes_count + p.replies_count * 2) DESC, p.created_at DESC',
      rising: 'p.replies_count DESC, p.created_at DESC',
      top:    'p.likes_count DESC, p.created_at DESC',
      latest: 'p.created_at DESC',
    };
    const orderBy = ORDER_MAP[sort] ?? ORDER_MAP.latest;

    const lim = Math.min(Number(limit) || 20, 100);
    const off = Number(offset) || 0;

    const posts = db
      .prepare(buildPostQuery(conds, orderBy) + ' LIMIT ? OFFSET ?')
      .all(...params, lim, off);

    const { total } = db
      .prepare(`SELECT COUNT(*) AS total FROM posts p WHERE ${conds.join(' AND ')}`)
      .get(...params);

    res.json({ posts: posts.map(p => formatPost(p, req.user?.id)), total, limit: lim, offset: off });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── GET /api/posts/:id ───────────────────────────────────────────
// Returns the post + its direct replies
router.get('/:id', optionalAuth, (req, res) => {
  try {
    const post = db.prepare(buildPostQuery(['p.id = ?'])).get(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const replies = db
      .prepare(buildPostQuery(['p.parent_id = ?'], 'p.created_at ASC'))
      .all(req.params.id);

    res.json({
      post:    formatPost(post, req.user?.id),
      replies: replies.map(r => formatPost(r, req.user?.id)),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── POST /api/posts ──────────────────────────────────────────────
// Body: type, category, title, content, media_urls[], thumbnail_url, parent_id
router.post('/', requireAuth, (req, res) => {
  try {
    const {
      type = 'text', category, title,
      content = '', media_urls = [],
      thumbnail_url, parent_id,
    } = req.body ?? {};

    const VALID_TYPES = ['text','image','gallery','video','preview'];
    if (!VALID_TYPES.includes(type))
      return res.status(400).json({ error: `type must be one of: ${VALID_TYPES.join(', ')}` });

    if (!content.trim() && !media_urls.length)
      return res.status(400).json({ error: 'Post must have content or at least one media URL' });

    if (parent_id && !db.prepare('SELECT 1 FROM posts WHERE id = ?').get(parent_id))
      return res.status(404).json({ error: 'Parent post not found' });

    const id = randomUUID();

    db.prepare(`
      INSERT INTO posts
        (id, author_id, parent_id, type, category, title, content, media_urls, thumbnail_url)
      VALUES (?,?,?,?,?,?,?,?,?)
    `).run(
      id, req.user.id, parent_id ?? null, type,
      category ?? null, title?.trim() ?? null,
      content, JSON.stringify(media_urls), thumbnail_url ?? null,
    );

    // ── side effects ──
    if (parent_id)
      db.prepare('UPDATE posts SET replies_count = replies_count + 1 WHERE id = ?').run(parent_id);

    db.prepare('UPDATE users SET posts_count = posts_count + 1 WHERE id = ?').run(req.user.id);

    if (category) {
      db.prepare('INSERT OR IGNORE INTO categories (id, name) VALUES (?,?)').run(randomUUID(), category);
      db.prepare('UPDATE categories SET post_count = post_count + 1 WHERE name = ?').run(category);
    }

    syncHashtags(id, `${content} ${title ?? ''}`);

    const post = db.prepare(buildPostQuery(['p.id = ?'])).get(id);
    res.status(201).json({ post: formatPost(post, req.user.id) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── PATCH /api/posts/:id ─────────────────────────────────────────
// Editable: content, title, category, media_urls, thumbnail_url
router.patch('/:id', requireAuth, (req, res) => {
  try {
    const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
    if (!post)                          return res.status(404).json({ error: 'Post not found' });
    if (post.author_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

    const { content, title, category, media_urls, thumbnail_url } = req.body ?? {};

    const fields = [
      ['content',       content],
      ['title',         title],
      ['category',      category],
      ['thumbnail_url', thumbnail_url],
      ['media_urls',    media_urls !== undefined ? JSON.stringify(media_urls) : undefined],
    ].filter(([, v]) => v !== undefined);

    if (!fields.length) return res.status(400).json({ error: 'No updatable fields provided' });

    db.prepare(`UPDATE posts SET ${fields.map(([k]) => `${k} = ?`).join(', ')} WHERE id = ?`)
      .run(...fields.map(([, v]) => v), req.params.id);

    if (content !== undefined)
      syncHashtags(req.params.id, `${content} ${title ?? ''}`);

    const updated = db.prepare(buildPostQuery(['p.id = ?'])).get(req.params.id);
    res.json({ post: formatPost(updated, req.user.id) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── DELETE /api/posts/:id ────────────────────────────────────────
router.delete('/:id', requireAuth, (req, res) => {
  try {
    const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
    if (!post)                          return res.status(404).json({ error: 'Post not found' });
    if (post.author_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

    if (post.parent_id)
      db.prepare('UPDATE posts SET replies_count = MAX(0, replies_count - 1) WHERE id = ?')
        .run(post.parent_id);

    if (post.category)
      db.prepare('UPDATE categories SET post_count = MAX(0, post_count - 1) WHERE name = ?')
        .run(post.category);

    db.prepare('UPDATE users SET posts_count = MAX(0, posts_count - 1) WHERE id = ?')
      .run(req.user.id);

    db.prepare('DELETE FROM posts WHERE id = ?').run(req.params.id);

    res.json({ message: 'Post deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── POST /api/posts/:id/like  (toggle) ──────────────────────────
router.post('/:id/like', requireAuth, (req, res) => {
  try {
    const post = db.prepare('SELECT id, author_id FROM posts WHERE id = ?').get(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const alreadyLiked = db
      .prepare('SELECT 1 FROM likes WHERE user_id=? AND post_id=?')
      .get(req.user.id, req.params.id);

    if (alreadyLiked) {
      db.prepare('DELETE FROM likes WHERE user_id=? AND post_id=?').run(req.user.id, req.params.id);
      db.prepare('UPDATE posts SET likes_count = MAX(0, likes_count - 1) WHERE id = ?').run(req.params.id);
      db.prepare('UPDATE users SET karma = MAX(0, karma - 1) WHERE id = ?').run(post.author_id);
    } else {
      db.prepare('INSERT INTO likes (user_id, post_id) VALUES (?,?)').run(req.user.id, req.params.id);
      db.prepare('UPDATE posts SET likes_count = likes_count + 1 WHERE id = ?').run(req.params.id);
      db.prepare('UPDATE users SET karma = karma + 1 WHERE id = ?').run(post.author_id);
    }

    const { likes_count } = db.prepare('SELECT likes_count FROM posts WHERE id = ?').get(req.params.id);
    res.json({ liked: !alreadyLiked, likes_count });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── POST /api/posts/:id/save  (toggle) ──────────────────────────
router.post('/:id/save', requireAuth, (req, res) => {
  try {
    const post = db.prepare('SELECT id FROM posts WHERE id = ?').get(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const alreadySaved = db
      .prepare('SELECT 1 FROM saves WHERE user_id=? AND post_id=?')
      .get(req.user.id, req.params.id);

    if (alreadySaved) {
      db.prepare('DELETE FROM saves WHERE user_id=? AND post_id=?').run(req.user.id, req.params.id);
      return res.json({ saved: false });
    }

    db.prepare('INSERT INTO saves (user_id, post_id) VALUES (?,?)').run(req.user.id, req.params.id);
    res.json({ saved: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
