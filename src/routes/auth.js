import { Router }     from 'express';
import bcrypt         from 'bcryptjs';
import jwt            from 'jsonwebtoken';
import { randomUUID } from 'crypto';
import db             from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// ── POST /api/auth/register ──────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { username, name, email, password } = req.body ?? {};

    if (!username || !name || !email || !password)
      return res.status(400).json({ error: 'username, name, email, and password are all required' });

    if (password.length < 8)
      return res.status(400).json({ error: 'Password must be at least 8 characters' });

    if (!/^[a-zA-Z0-9_]+$/.test(username))
      return res.status(400).json({ error: 'Username may only contain letters, numbers, and underscores' });

    const conflict = db
      .prepare('SELECT username, email FROM users WHERE username = ? OR email = ?')
      .get(username.toLowerCase(), email.toLowerCase());

    if (conflict) {
      const field = conflict.username === username.toLowerCase() ? 'Username' : 'Email';
      return res.status(409).json({ error: `${field} is already in use` });
    }

    const id            = randomUUID();
    const password_hash = await bcrypt.hash(password, 12);

    db.prepare(`
      INSERT INTO users (id, username, name, email, password_hash)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, username.toLowerCase(), name.trim(), email.toLowerCase(), password_hash);

    const user = db
      .prepare('SELECT id, username, name, email, avatar_url, bio, karma, created_at FROM users WHERE id = ?')
      .get(id);

    const token = jwt.sign(
      { id, username: username.toLowerCase() },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
    );

    res.status(201).json({ user, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── POST /api/auth/login ─────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body ?? {};

    if (!email || !password)
      return res.status(400).json({ error: 'email and password are required' });

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());

    if (!user || !(await bcrypt.compare(password, user.password_hash)))
      return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
    );

    const { password_hash, ...safeUser } = user;
    res.json({ user: safeUser, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── POST /api/auth/logout ────────────────────────────────────────
router.post('/logout', requireAuth, (req, res) => {
  try {
    const decoded   = jwt.decode(req.token);
    const expiresAt = new Date(decoded.exp * 1000).toISOString();

    // Add to blacklist so it can't be reused
    db.prepare('INSERT OR IGNORE INTO token_blacklist (token, expires_at) VALUES (?,?)')
      .run(req.token, expiresAt);

    // Opportunistically purge expired entries
    db.prepare("DELETE FROM token_blacklist WHERE expires_at < datetime('now')").run();

    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
