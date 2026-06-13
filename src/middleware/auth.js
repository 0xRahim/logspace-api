import jwt from 'jsonwebtoken';
import db  from '../db/index.js';

/**
 * Enforces a valid Bearer JWT.
 * Attaches req.user (decoded payload) and req.token (raw string).
 */
export const requireAuth = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer '))
    return res.status(401).json({ error: 'Authentication required' });

  const token = header.slice(7);

  // Reject revoked tokens
  if (db.prepare('SELECT 1 FROM token_blacklist WHERE token = ?').get(token))
    return res.status(401).json({ error: 'Token has been revoked — please log in again' });

  try {
    req.user  = jwt.verify(token, process.env.JWT_SECRET);
    req.token = token;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

/**
 * Parses a Bearer JWT if present, but never rejects the request.
 * req.user is null for unauthenticated callers.
 */
export const optionalAuth = (req, res, next) => {
  const header = req.headers.authorization;
  req.user  = null;
  req.token = null;
  if (!header?.startsWith('Bearer ')) return next();
  try {
    req.user  = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    req.token = header.slice(7);
  } catch { /* silently ignore */ }
  next();
};
