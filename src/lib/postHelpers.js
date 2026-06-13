import { randomUUID } from 'crypto';
import db from '../db/index.js';

// ── cached prepared statements (created once per process) ──────
const stmtIsLiked = db.prepare('SELECT 1 FROM likes WHERE user_id=? AND post_id=?');
const stmtIsSaved = db.prepare('SELECT 1 FROM saves WHERE user_id=? AND post_id=?');

// ── extract unique lowercase hashtags from text ────────────────
export function extractHashtags(text = '') {
  return [...new Set((text.match(/#(\w+)/g) ?? []).map(h => h.slice(1).toLowerCase()))];
}

/**
 * Builds a full SELECT for posts with author info + aggregated hashtags.
 *
 * @param {string[]} conditions  Array of SQL WHERE clauses (joined with AND)
 * @param {string}   orderBy     ORDER BY expression
 */
export function buildPostQuery(conditions = [], orderBy = 'p.created_at DESC') {
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  return `
    SELECT
      p.*,
      u.username   AS author_username,
      u.name       AS author_name,
      u.avatar_url AS author_avatar,
      GROUP_CONCAT(DISTINCT h.name) AS hashtags_csv
    FROM posts p
    JOIN  users         u  ON u.id         = p.author_id
    LEFT JOIN post_hashtags ph ON ph.post_id  = p.id
    LEFT JOIN hashtags      h  ON h.id        = ph.hashtag_id
    ${where}
    GROUP BY p.id
    ORDER BY ${orderBy}
  `;
}

/**
 * Converts a raw DB row into a clean API response object.
 * Parses media_urls JSON, splits hashtags_csv, and optionally
 * hydrates is_liked / is_saved for the current viewer.
 */
export function formatPost(raw, userId = null) {
  if (!raw) return null;
  const post = {
    ...raw,
    media_urls: JSON.parse(raw.media_urls ?? '[]'),
    hashtags:   raw.hashtags_csv ? raw.hashtags_csv.split(',') : [],
    is_liked:   false,
    is_saved:   false,
  };
  delete post.hashtags_csv;
  if (userId) {
    post.is_liked = !!stmtIsLiked.get(userId, raw.id);
    post.is_saved = !!stmtIsSaved.get(userId, raw.id);
  }
  return post;
}

/**
 * Parses hashtags from text and upserts them + links to the post.
 * Runs inside a single transaction for atomicity.
 */
export function syncHashtags(postId, text) {
  const tags = extractHashtags(text);
  if (!tags.length) return;

  const ins = db.prepare('INSERT OR IGNORE INTO hashtags (id, name) VALUES (?,?)');
  const inc = db.prepare('UPDATE hashtags SET uses_count = uses_count + 1 WHERE name = ?');
  const lnk = db.prepare(`
    INSERT OR IGNORE INTO post_hashtags (post_id, hashtag_id)
    SELECT ?, id FROM hashtags WHERE name = ?
  `);

  db.exec('BEGIN TRANSACTION');
  try {
    tags.forEach(t => { ins.run(randomUUID(), t); inc.run(t); lnk.run(postId, t); });
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
