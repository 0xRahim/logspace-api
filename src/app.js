import 'dotenv/config';
import express from 'express';
import cors    from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join }  from 'path';
import db from './db/index.js';

import authRoutes       from './routes/auth.js';
import postsRoutes      from './routes/posts.js';
import usersRoutes      from './routes/users.js';
import exploreRoutes    from './routes/explore.js';
import searchRoutes     from './routes/search.js';
import categoriesRoutes from './routes/categories.js';
import uploadRoutes     from './routes/upload.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

// ── guard: require JWT_SECRET before starting ────────────────────
if (!process.env.JWT_SECRET) {
  console.error('\n❌  JWT_SECRET is not set.');
  console.error('   Copy .env.example → .env and set a strong secret.\n');
  process.exit(1);
}

const __dirname = dirname(fileURLToPath(import.meta.url));
const app       = express();

// ── global middleware ────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Serve uploaded media files
app.use('/uploads', express.static(join(__dirname, '../uploads')));

// ── health check ─────────────────────────────────────────────────
app.get('/api/health', (_req, res) =>
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
);

// ── route mounting ────────────────────────────────────────────────
app.use('/api/auth',  authRoutes);       // /api/auth/register|login|logout
app.use('/api/posts', postsRoutes);      // /api/posts  (CRUD + like/save)
app.use('/api/users', usersRoutes);      // /api/users/me  /api/users/:username  etc.
app.use('/api',       exploreRoutes);    // /api/explore/trending  /api/saved  /api/user/export
app.use('/api',       searchRoutes);     // /api/search
app.use('/api',       categoriesRoutes); // /api/categories
app.use('/api',       uploadRoutes);     // /api/upload  /api/upload/multiple

// ── error handling ────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── background job: purge expired blacklisted tokens hourly ──────
setInterval(
  () => db.prepare("DELETE FROM token_blacklist WHERE expires_at < datetime('now')").run(),
  60 * 60 * 1000,
);

// ── start ─────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚀  LogSpace API    →  http://localhost:${PORT}`);
  console.log(`📋  Health check   →  http://localhost:${PORT}/api/health\n`);
});
