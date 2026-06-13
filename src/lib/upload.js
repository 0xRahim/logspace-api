import multer from 'multer';
import { extname, dirname, join } from 'path';
import { mkdirSync } from 'fs';
import { fileURLToPath } from 'url';

const __dirname   = dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = process.env.UPLOADS_DIR
  ? join(process.cwd(), process.env.UPLOADS_DIR)
  : join(__dirname, '../../uploads');

mkdirSync(UPLOADS_DIR, { recursive: true });

const ALLOWED_EXT = new Set([
  '.jpg', '.jpeg', '.png', '.gif', '.webp',   // images
  '.mp4', '.webm', '.mov',                     // videos
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename:    (_req, file, cb) => {
    const uid = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uid}${extname(file.originalname).toLowerCase()}`);
  },
});

export const upload = multer({
  storage,
  limits:     { fileSize: 50 * 1024 * 1024 },   // 50 MB
  fileFilter: (_req, file, cb) =>
    cb(null, ALLOWED_EXT.has(extname(file.originalname).toLowerCase())),
});

export { UPLOADS_DIR };
