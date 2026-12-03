import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import { env } from '../config/env.js';
import { AppError } from './errorHandler.js';

if (!fs.existsSync(env.uploadsDir)) {
  fs.mkdirSync(env.uploadsDir, { recursive: true });
}

const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.txt',
  '.md',
  '.csv',
  '.json',
  '.doc',
  '.docx',
  '.xlsx',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, env.uploadsDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const unique = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
    cb(null, unique);
  },
});

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return cb(
      new AppError(
        `Unsupported file extension (${ext}). Allowed: PDF, TXT, MD, CSV, JSON, DOC, DOCX, XLSX.`,
        400,
        'UNSUPPORTED_FILE_TYPE'
      )
    );
  }
  cb(null, true);
};

export const uploadSingleDocument = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
}).single('file');

/**
 * Best-effort safe text extraction for text-like files and simple readable PDF streams
 * without external binary dependencies.
 */
export const extractDocumentText = (filePath, originalName) => {
  try {
    const ext = path.extname(originalName).toLowerCase();
    const rawBuffer = fs.readFileSync(filePath);

    if (['.txt', '.md', '.csv', '.json'].includes(ext)) {
      return rawBuffer.toString('utf8').slice(0, 20000);
    }

    if (ext === '.pdf') {
      // Extract ASCII printable segments cleanly for PDFs when unencrypted text streams exist
      const ascii = rawBuffer.toString('latin1');
      const matches = ascii.match(/[A-Za-z0-9][A-Za-z0-9 ,.;:!?$%@#&()\-_/'"\n]{12,}/g) || [];
      const cleaned = matches
        .filter((s) => !s.includes('endobj') && !s.includes('FlateDecode') && !s.includes('/Type'))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      return cleaned.slice(0, 15000);
    }

    return `Uploaded document: ${originalName} (${rawBuffer.length} bytes).`;
  } catch {
    return '';
  }
};
