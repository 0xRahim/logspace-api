import { Router }    from 'express';
import bcrypt        from 'bcryptjs';
import db            from '../db/index.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';

const router = Router();

// Strips password_hash before sending user data
const strip = ({ password_hash, ...rest }) => rest;

// ── GET /api/users/me ────────────────────────────────────────────
router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user: strip(user) });
});

// ── PATCH /api/users/me ──────────────────────────────────────────
// Updatable: name, bio, avatar_url, banner_url
router.patch('/me', requireAuth, (req, res) => {
  try {
    const { name, bio, avatar_url, banner_url } = req.body ?? {};

    const fields = [['name', name], ['bio', bio], ['avatar_url', avatar_url], ['banner_url', banner_url]]
      .filter(([, v]) => v !== undefined);

    if (!fields.length)
      return res.status(400).json({ error: 'No updatable fields provided' });

    db.prepare(`UPDATE users SET ${fields.map(([k]) => `${k} = ?`).join(', ')} WHERE id = ?`)
      .run(...fields.map(([, v]) => v), req.user.id);

    res.json({ user: strip(db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id)) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── POST /api/users/me/password ──────────────────────────────────
router.post('/me/password', requireAuth, async (req, res) => {
  try {
    const { current_password, new_password } = req.body ?? {};

    if (!current_password || !new_password)
      return res.status(400).json({ error: 'current_password and new_password are required' });

    if (new_password.length < 8)
      return res.status(400).json({ error: 'New password must be at least 8 characters' });

    const { password_hash } = db
      .prepare('SELECT password_hash FROM users WHERE id = ?')
      .get(req.user.id);

    if (!(await bcrypt.compare(current_password, password_hash)))
      return res.status(401).json({ error: 'Current password is incorrect' });

    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?')
      .run(await bcrypt.hash(new_password, 12), req.user.id);

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── DELETE /api/users/me ─────────────────────────────────────────
// Requires password confirmation; cascades to all user content
router.delete('/me', requireAuth, async (req, res) => {
  try {
    const { password } = req.body ?? {};
    if (!password)
      return res.status(400).json({ error: 'Password confirmation is required to delete your account' });

    const { password_hash } = db
      .prepare('SELECT password_hash FROM users WHERE id = ?')
      .get(req.user.id);

    if (!(await bcrypt.compare(password, password_hash)))
      return res.status(401).json({ error: 'Incorrect password' });

    db.prepare('DELETE FROM users WHERE id = ?').run(req.user.id);
    res.json({ message: 'Account permanently deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── GET /api/users/:username ─────────────────────────────────────
// NOTE: must be declared AFTER all /me routes so "me" isn't matched as a username
router.get('/:username', optionalAuth, (req, res) => {
  try {
    const user = db
      .prepare('SELECT * FROM users WHERE username = ?')
      .get(req.params.username.toLowerCase());

    if (!user) return res.status(404).json({ error: 'User not found' });

    const is_following = req.user
      ? !!db.prepare('SELECT 1 FROM follows WHERE follower_id=? AND following_id=?')
           .get(req.user.id, user.id)
      : false;

    res.json({ user: { ...strip(user), is_following } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── POST /api/users/:id/follow  (toggle) ────────────────────────
router.post('/:id/follow', requireAuth, (req, res) => {
  try {
    const target = db.prepare('SELECT id FROM users WHERE id = ?').get(req.params.id);
    if (!target)                   return res.status(404).json({ error: 'User not found' });
    if (target.id === req.user.id) return res.status(400).json({ error: 'Cannot follow yourself' });

    const already = db
      .prepare('SELECT 1 FROM follows WHERE follower_id=? AND following_id=?')
      .get(req.user.id, target.id);

    if (already) {
      db.prepare('DELETE FROM follows WHERE follower_id=? AND following_id=?').run(req.user.id, target.id);
      db.prepare('UPDATE users SET followers_count = MAX(0, followers_count - 1) WHERE id = ?').run(target.id);
      db.prepare('UPDATE users SET following_count = MAX(0, following_count - 1) WHERE id = ?').run(req.user.id);
      return res.json({ following: false });
    }

    db.prepare('INSERT INTO follows (follower_id, following_id) VALUES (?,?)').run(req.user.id, target.id);
    db.prepare('UPDATE users SET followers_count = followers_count + 1 WHERE id = ?').run(target.id);
    db.prepare('UPDATE users SET following_count = following_count + 1 WHERE id = ?').run(req.user.id);
    res.json({ following: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── GET /api/users/:id/followers ─────────────────────────────────
router.get('/:id/followers', (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;
    const users = db.prepare(`
      SELECT u.id, u.username, u.name, u.avatar_url, u.bio, u.karma, u.followers_count
      FROM follows f JOIN users u ON u.id = f.follower_id
      WHERE f.following_id = ?
      ORDER BY f.created_at DESC
      LIMIT ? OFFSET ?
    `).all(req.params.id, Number(limit), Number(offset));
    res.json({ followers: users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── GET /api/users/:id/following ─────────────────────────────────
router.get('/:id/following', (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;
    const users = db.prepare(`
      SELECT u.id, u.username, u.name, u.avatar_url, u.bio, u.karma, u.followers_count
      FROM follows f JOIN users u ON u.id = f.following_id
      WHERE f.follower_id = ?
      ORDER BY f.created_at DESC
      LIMIT ? OFFSET ?
    `).all(req.params.id, Number(limit), Number(offset));
    res.json({ following: users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
