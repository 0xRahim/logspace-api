import { Router }   from 'express';
import { requireAuth } from '../middleware/auth.js';
import { upload }      from '../lib/upload.js';

const router = Router();

const buildUrl = (req, filename) =>
  `${req.protocol}://${req.get('host')}/uploads/${filename}`;

// ── POST /api/upload ─────────────────────────────────────────────
// Form field: file (single)
// Returns the public URL to use in media_urls or thumbnail_url
router.post('/upload', requireAuth, upload.single('file'), (req, res) => {
  if (!req.file)
    return res.status(400).json({ error: 'No valid file received. Allowed: jpg, jpeg, png, gif, webp, mp4, webm, mov' });

  res.status(201).json({
    url:      buildUrl(req, req.file.filename),
    filename: req.file.filename,
    size:     req.file.size,
    mimetype: req.file.mimetype,
  });
});

// ── POST /api/upload/multiple ────────────────────────────────────
// Form field: files[] (up to 10)
router.post('/upload/multiple', requireAuth, upload.array('files', 10), (req, res) => {
  if (!req.files?.length)
    return res.status(400).json({ error: 'No valid files received. Allowed: jpg, jpeg, png, gif, webp, mp4, webm, mov' });

  res.status(201).json({
    urls: req.files.map(f => ({
      url:      buildUrl(req, f.filename),
      filename: f.filename,
      size:     f.size,
      mimetype: f.mimetype,
    })),
  });
});

export default router;
