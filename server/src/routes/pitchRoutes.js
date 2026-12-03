import express from 'express';
import fs from 'fs';
import { query } from '../config/db.js';
import { asyncHandler, authenticate } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { uploadSingleDocument, extractDocumentText } from '../middleware/upload.js';
import { assertStartupOwnership, logAgentAudit, resolveActiveStartupForUser } from '../services/ownershipService.js';
import { aiRuntime } from '../services/aiRuntime.js';

const router = express.Router();

router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const startup = await resolveActiveStartupForUser(req.user, req.query.startupId);
    if (!startup) {
      return res.json({ startup: null, analyses: [] });
    }

    const { rows } = await query(
      'SELECT * FROM pitch_analyses WHERE startup_id = $1 ORDER BY created_at DESC',
      [startup.id]
    );

    res.json({ startup, analyses: rows });
  })
);

router.post(
  '/analyze',
  authenticate,
  uploadSingleDocument,
  asyncHandler(async (req, res) => {
    const { startupId, pitchText = '' } = req.body || {};
    const startup = startupId
      ? await assertStartupOwnership(startupId, req.user)
      : await resolveActiveStartupForUser(req.user);

    if (!startup) {
      throw new AppError('Create a startup profile first before running Pitch Pilot.', 400, 'NO_STARTUP_PROFILE');
    }

    let extracted = String(pitchText || '').trim();
    let fileName = 'Founder Pitch Narrative';
    let storagePath = '';

    if (req.file) {
      fileName = req.file.originalname;
      storagePath = req.file.path;
      const fromFile = extractDocumentText(req.file.path, req.file.originalname);
      extracted = `${fromFile}\n${extracted}`.trim();
    }

    if (!extracted && !startup.pitch_summary) {
      throw new AppError('Provide pitch text or upload a pitch document to analyze.', 400, 'EMPTY_PITCH_INPUT');
    }

    const analysis = await aiRuntime.analyzePitchContent(startup, fileName, extracted || startup.pitch_summary);

    const { rows } = await query(
      `INSERT INTO pitch_analyses (
        startup_id, user_id, file_name, storage_path, raw_excerpt,
        readiness_score, category_scores, strengths, weaknesses, missing_info,
        suggestions, generated_pitch, ai_provider
      ) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9::jsonb,$10::jsonb,$11::jsonb,$12,$13)
      RETURNING *`,
      [
        startup.id,
        req.user.id,
        fileName,
        storagePath,
        extracted.slice(0, 1500),
        analysis.readinessScore,
        JSON.stringify(analysis.categoryScores || {}),
        JSON.stringify(analysis.strengths || []),
        JSON.stringify(analysis.weaknesses || []),
        JSON.stringify(analysis.missingInfo || []),
        JSON.stringify(analysis.suggestions || []),
        analysis.generatedPitch || '',
        analysis.provider || 'local-harness-engine',
      ]
    );

    await logAgentAudit({
      startupId: startup.id,
      userId: req.user.id,
      agentName: 'DataRoom & Pitch Agent',
      toolName: 'analyze_pitch_tool',
      action: `Evaluated pitch material (${fileName})`,
      provider: analysis.provider,
      inputSummary: `File: ${fileName}`,
      outputSummary: `Readiness Score: ${analysis.readinessScore}/100`,
      status: 'success',
    });

    res.status(201).json({ analysis: rows[0] });
  })
);

router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { rows } = await query('SELECT * FROM pitch_analyses WHERE id = $1', [id]);
    if (!rows[0]) {
      throw new AppError('Pitch analysis not found.', 404, 'PITCH_NOT_FOUND');
    }
    await assertStartupOwnership(rows[0].startup_id, req.user);

    if (rows[0].storage_path && fs.existsSync(rows[0].storage_path)) {
      fs.unlinkSync(rows[0].storage_path);
    }

    await query('DELETE FROM pitch_analyses WHERE id = $1', [id]);
    res.json({ deletedId: id });
  })
);

export default router;
