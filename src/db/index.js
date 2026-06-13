import { DatabaseSync } from 'node:sqlite';
import { randomUUID }   from 'crypto';
import { fileURLToPath } from 'url';
import { dirname, join }  from 'path';
import { mkdirSync }      from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT      = join(__dirname, '../..');

mkdirSync(ROOT, { recursive: true });

const DB_PATH = process.env.DB_PATH
  ? join(process.cwd(), process.env.DB_PATH)
  : join(ROOT, 'logspace.db');

const db = new DatabaseSync(DB_PATH);

// Perf & integrity
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");

// ─────────────────────────── schema ───────────────────────────

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id              TEXT PRIMARY KEY,
    username        TEXT UNIQUE NOT NULL,
    name            TEXT NOT NULL,
    email           TEXT UNIQUE NOT NULL,
    password_hash   TEXT NOT NULL,
    avatar_url      TEXT,
    banner_url      TEXT,
    bio             TEXT    DEFAULT '',
    karma           INTEGER DEFAULT 0,
    followers_count INTEGER DEFAULT 0,
    following_count INTEGER DEFAULT 0,
    posts_count     INTEGER DEFAULT 0,
    created_at      TEXT    DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS categories (
    id         TEXT PRIMARY KEY,
    name       TEXT    UNIQUE NOT NULL,
    post_count INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS hashtags (
    id         TEXT PRIMARY KEY,
    name       TEXT    UNIQUE NOT NULL,
    uses_count INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS posts (
    id            TEXT PRIMARY KEY,
    author_id     TEXT NOT NULL,
    parent_id     TEXT,
    type          TEXT NOT NULL DEFAULT 'text'
                    CHECK(type IN ('text','image','gallery','video','preview')),
    category      TEXT,
    title         TEXT,
    content       TEXT    NOT NULL DEFAULT '',
    media_urls    TEXT    NOT NULL DEFAULT '[]',
    thumbnail_url TEXT,
    likes_count   INTEGER DEFAULT 0,
    replies_count INTEGER DEFAULT 0,
    created_at    TEXT    DEFAULT (datetime('now')),
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_id) REFERENCES posts(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS post_hashtags (
    post_id    TEXT NOT NULL,
    hashtag_id TEXT NOT NULL,
    PRIMARY KEY (post_id, hashtag_id),
    FOREIGN KEY (post_id)    REFERENCES posts(id)    ON DELETE CASCADE,
    FOREIGN KEY (hashtag_id) REFERENCES hashtags(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS likes (
    user_id    TEXT NOT NULL,
    post_id    TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, post_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS saves (
    user_id    TEXT NOT NULL,
    post_id    TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, post_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS follows (
    follower_id  TEXT NOT NULL,
    following_id TEXT NOT NULL,
    created_at   TEXT DEFAULT (datetime('now')),
    PRIMARY KEY (follower_id, following_id),
    FOREIGN KEY (follower_id)  REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS token_blacklist (
    token      TEXT PRIMARY KEY,
    expires_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_posts_author     ON posts(author_id);
  CREATE INDEX IF NOT EXISTS idx_posts_parent     ON posts(parent_id);
  CREATE INDEX IF NOT EXISTS idx_posts_category   ON posts(category);
  CREATE INDEX IF NOT EXISTS idx_posts_type       ON posts(type);
  CREATE INDEX IF NOT EXISTS idx_posts_created    ON posts(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_likes_post       ON likes(post_id);
  CREATE INDEX IF NOT EXISTS idx_saves_user       ON saves(user_id);
  CREATE INDEX IF NOT EXISTS idx_follows_follower  ON follows(follower_id);
  CREATE INDEX IF NOT EXISTS idx_follows_following ON follows(following_id);
`);

// ─────────────────────────── seed ─────────────────────────────

const { count } = db.prepare('SELECT COUNT(*) AS count FROM categories').get();
if (count === 0) {
  const ins = db.prepare('INSERT OR IGNORE INTO categories (id, name) VALUES (?,?)');
  db.exec('BEGIN TRANSACTION');
  try {
    ['Technology','AI','Design','Science','Gaming',
     'Politics','Business','Health','Art','Sports']
      .forEach(name => ins.run(randomUUID(), name));
    db.exec('COMMIT');
    console.log('✅  Seeded default categories');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export default db;
