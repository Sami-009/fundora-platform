import express from 'express';
import fs from 'fs';
import { z } from 'zod';
import { query } from '../config/db.js';
import { asyncHandler, authenticate } from '../middleware/auth.js';
import { AppError, validate } from '../middleware/errorHandler.js';
import { uploadSingleDocument, extractDocumentText } from '../middleware/upload.js';
import { assertStartupOwnership, logAgentAudit, resolveActiveStartupForUser } from '../services/ownershipService.js';
import { aiRuntime } from '../services/aiRuntime.js';

const router = express.Router();

const qaSchema = z.object({
  startupId: z.coerce.number().int().optional(),
  question: z.string().trim().min(3, 'Enter a question for DataRoom AI').max(1000),
});

router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const startup = await resolveActiveStartupForUser(req.user, req.query.startupId);
    if (!startup) {
      return res.json({ startup: null, documents: [] });
    }

    const { category, search } = req.query;
    const conditions = ['startup_id = $1'];
    const params = [startup.id];

    if (category && category !== 'All') {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }
    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(title ILIKE $${params.length} OR file_name ILIKE $${params.length} OR summary ILIKE $${params.length} OR extracted_text ILIKE $${params.length})`);
    }

    const { rows } = await query(
      `SELECT id, startup_id, uploaded_by, title, category, file_name, mime_type, file_size, access_level, summary, created_at
       FROM dataroom_documents
       WHERE ${conditions.join(' AND ')}
       ORDER BY created_at DESC`,
      params
    );

    res.json({ startup, documents: rows });
  })
);

router.post(
  '/upload',
  authenticate,
  uploadSingleDocument,
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError('Select a file to upload.', 400, 'FILE_REQUIRED');
    }

    const { startupId, title, category = 'Pitch Deck', accessLevel = 'Gated / NDA' } = req.body || {};
    const startup = startupId
      ? await assertStartupOwnership(startupId, req.user)
      : await resolveActiveStartupForUser(req.user);

    if (!startup) {
      if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      throw new AppError('Create a startup profile first before uploading documents.', 400, 'NO_STARTUP_PROFILE');
    }

    const extractedText = extractDocumentText(req.file.path, req.file.originalname);
    const { summary, provider } = await aiRuntime.summarizeDocument(req.file.originalname, extractedText, category);

    const { rows } = await query(
      `INSERT INTO dataroom_documents (
        startup_id, uploaded_by, title, category, file_name,
        mime_type, file_size, storage_path, access_level, extracted_text, summary
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      RETURNING id, startup_id, uploaded_by, title, category, file_name, mime_type, file_size, access_level, summary, created_at`,
      [
        startup.id,
        req.user.id,
        title?.trim() || req.file.originalname,
        category,
        req.file.originalname,
        req.file.mimetype,
        req.file.size,
        req.file.path,
        accessLevel,
        extractedText,
        summary,
      ]
    );

    await logAgentAudit({
      startupId: startup.id,
      userId: req.user.id,
      agentName: 'DataRoom & Pitch Agent',
      toolName: 'index_dataroom_document',
      action: `Uploaded & summarized ${req.file.originalname}`,
      provider,
      inputSummary: `${category} (${req.file.size} bytes)`,
      outputSummary: summary.slice(0, 200),
      status: 'success',
    });

    res.status(201).json({ document: rows[0] });
  })
);

router.post(
  '/qa',
  authenticate,
  validate(qaSchema),
  asyncHandler(async (req, res) => {
    const { startupId, question } = req.body;
    const startup = startupId
      ? await assertStartupOwnership(startupId, req.user)
      : await resolveActiveStartupForUser(req.user);

    if (!startup) {
      throw new AppError('Create a startup profile first.', 400, 'NO_STARTUP_PROFILE');
    }

    const { rows: docs } = await query(
      'SELECT * FROM dataroom_documents WHERE startup_id = $1 ORDER BY created_at DESC',
      [startup.id]
    );

    const result = await aiRuntime.answerDataRoomQuestion(question, docs);

    await logAgentAudit({
      startupId: startup.id,
      userId: req.user.id,
      agentName: 'DataRoom & Pitch Agent',
      toolName: 'query_dataroom_tool',
      action: 'Answered DataRoom Q&A query',
      provider: result.provider,
      inputSummary: question,
      outputSummary: `Cited ${result.references.length} document(s)`,
      status: 'success',
    });

    res.json(result);
  })
);

router.get(
  '/:id/download',
  authenticate,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { rows } = await query('SELECT * FROM dataroom_documents WHERE id = $1', [id]);
    const doc = rows[0];
    if (!doc) {
      throw new AppError('Document not found.', 404, 'DOCUMENT_NOT_FOUND');
    }
    await assertStartupOwnership(doc.startup_id, req.user);

    if (!fs.existsSync(doc.storage_path)) {
      throw new AppError('Stored file is missing on server.', 404, 'FILE_MISSING');
    }

    res.download(doc.storage_path, doc.file_name);
  })
);

router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { rows } = await query('SELECT * FROM dataroom_documents WHERE id = $1', [id]);
    const doc = rows[0];
    if (!doc) {
      throw new AppError('Document not found.', 404, 'DOCUMENT_NOT_FOUND');
    }
    await assertStartupOwnership(doc.startup_id, req.user);

    if (doc.storage_path && fs.existsSync(doc.storage_path)) {
      fs.unlinkSync(doc.storage_path);
    }

    await query('DELETE FROM dataroom_documents WHERE id = $1', [id]);
    res.json({ deletedId: id });
  })
);

export default router;
