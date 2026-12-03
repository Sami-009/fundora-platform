import express from 'express';
import { z } from 'zod';
import { query } from '../config/db.js';
import { asyncHandler, authenticate } from '../middleware/auth.js';
import { AppError, validate } from '../middleware/errorHandler.js';
import { assertStartupOwnership, resolveActiveStartupForUser } from '../services/ownershipService.js';
import { agentTools } from '../services/agentTools.js';

const router = express.Router();

const investorSchema = z.object({
  name: z.string().trim().min(2).max(150),
  firm: z.string().trim().min(2).max(160),
  investor_type: z.string().trim().max(80).optional().default('Venture Capital'),
  industries: z.array(z.string().trim()).min(1, 'At least one industry required'),
  stages: z.array(z.string().trim()).min(1, 'At least one stage required'),
  geography: z.string().trim().min(2).max(120).default('United States'),
  min_check: z.coerce.number().int().min(0).default(250000),
  max_check: z.coerce.number().int().min(0).default(2000000),
  thesis: z.string().trim().max(2000).optional().default(''),
  portfolio_companies: z.array(z.string().trim()).optional().default([]),
  email: z.string().trim().max(255).optional().default(''),
});

router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const { search, industry, stage, geography } = req.query;
    const conditions = [];
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(name ILIKE $${params.length} OR firm ILIKE $${params.length} OR thesis ILIKE $${params.length})`);
    }
    if (industry && industry !== 'All') {
      params.push(industry);
      conditions.push(`EXISTS (SELECT 1 FROM unnest(industries) AS ind WHERE ind ILIKE '%' || $${params.length} || '%')`);
    }
    if (stage && stage !== 'All') {
      params.push(stage);
      conditions.push(`$${params.length} = ANY(stages)`);
    }
    if (geography && geography !== 'All') {
      params.push(`%${geography}%`);
      conditions.push(`(geography ILIKE $${params.length} OR geography ILIKE '%Global%')`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const { rows } = await query(`SELECT * FROM investors ${where} ORDER BY id DESC`, params);

    res.json({ investors: rows });
  })
);

router.post(
  '/',
  authenticate,
  validate(investorSchema),
  asyncHandler(async (req, res) => {
    const d = req.body;
    if (d.max_check < d.min_check) {
      throw new AppError('max_check must be greater than or equal to min_check.', 400, 'INVALID_RANGE');
    }

    const { rows } = await query(
      `INSERT INTO investors (
        owner_id, name, firm, investor_type, industries, stages,
        geography, min_check, max_check, thesis, portfolio_companies, email, verified
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,TRUE) RETURNING *`,
      [
        req.user.id,
        d.name,
        d.firm,
        d.investor_type,
        d.industries,
        d.stages,
        d.geography,
        d.min_check,
        d.max_check,
        d.thesis,
        d.portfolio_companies,
        d.email,
      ]
    );

    res.status(201).json({ investor: rows[0] });
  })
);

router.put(
  '/:id',
  authenticate,
  validate(investorSchema.partial()),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { rows: existingRows } = await query('SELECT * FROM investors WHERE id = $1', [id]);
    const existing = existingRows[0];
    if (!existing) {
      throw new AppError('Investor not found.', 404, 'INVESTOR_NOT_FOUND');
    }
    if (existing.owner_id && existing.owner_id !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('Cannot modify another user investor profile.', 403, 'FORBIDDEN');
    }

    const d = { ...existing, ...req.body };
    const { rows } = await query(
      `UPDATE investors SET
        name=$1, firm=$2, investor_type=$3, industries=$4, stages=$5,
        geography=$6, min_check=$7, max_check=$8, thesis=$9,
        portfolio_companies=$10, email=$11, updated_at=NOW()
       WHERE id=$12 RETURNING *`,
      [
        d.name,
        d.firm,
        d.investor_type,
        d.industries,
        d.stages,
        d.geography,
        d.min_check,
        d.max_check,
        d.thesis,
        d.portfolio_companies,
        d.email,
        id,
      ]
    );

    res.json({ investor: rows[0] });
  })
);

router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { rows: existingRows } = await query('SELECT * FROM investors WHERE id = $1', [id]);
    const existing = existingRows[0];
    if (!existing) {
      throw new AppError('Investor not found.', 404, 'INVESTOR_NOT_FOUND');
    }
    if (existing.owner_id !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('You can only delete investors you created.', 403, 'FORBIDDEN');
    }

    await query('DELETE FROM investors WHERE id = $1', [id]);
    res.json({ deletedId: id });
  })
);

router.get(
  '/matches',
  authenticate,
  asyncHandler(async (req, res) => {
    const startup = await resolveActiveStartupForUser(req.user, req.query.startupId);
    if (!startup) {
      return res.json({ startup: null, matches: [] });
    }

    const { rows } = await query(
      `SELECT m.*,
              row_to_json(i.*) AS investor
       FROM investor_matches m
       JOIN investors i ON i.id = m.investor_id
       WHERE m.startup_id = $1
       ORDER BY m.match_score DESC, m.id ASC`,
      [startup.id]
    );

    res.json({ startup, matches: rows });
  })
);

router.post(
  '/match/run',
  authenticate,
  asyncHandler(async (req, res) => {
    const { startupId, filters = {} } = req.body || {};
    const startup = startupId
      ? await assertStartupOwnership(startupId, req.user)
      : await resolveActiveStartupForUser(req.user);

    if (!startup) {
      throw new AppError('Create a startup profile first before running Investor Match AI.', 400, 'NO_STARTUP_PROFILE');
    }

    const investors = await agentTools.searchInvestorsTool({
      startup,
      userId: req.user.id,
      filters,
    });

    const ranked = await agentTools.scoreCompatibilityTool({
      startup,
      userId: req.user.id,
      investors,
    });

    res.json({ startup, matches: ranked });
  })
);

router.post(
  '/matches/:matchId/approve',
  authenticate,
  asyncHandler(async (req, res) => {
    const matchId = Number(req.params.matchId);
    const { queueOutreachDraft = true } = req.body || {};

    const { rows } = await query(
      `SELECT m.*, row_to_json(i.*) AS investor
       FROM investor_matches m
       JOIN investors i ON i.id = m.investor_id
       WHERE m.id = $1`,
      [matchId]
    );

    const match = rows[0];
    if (!match) {
      throw new AppError('Match record not found.', 404, 'MATCH_NOT_FOUND');
    }

    const startup = await assertStartupOwnership(match.startup_id, req.user);
    const deal = await agentTools.addApprovedMatchToCrmTool({
      startup,
      investor: match.investor,
      matchScore: match.match_score,
      userId: req.user.id,
    });

    let approval = null;
    if (queueOutreachDraft) {
      const drafted = await agentTools.draftOutreachForApprovalTool({
        startup,
        investor: match.investor,
        dealId: deal.id,
        userId: req.user.id,
        founderName: req.user.name,
      });
      approval = drafted.approval;
    }

    res.json({
      deal,
      approval,
      message: 'Investor approved into CRM and personalized outreach prepared for your approval.',
    });
  })
);

router.post(
  '/matches/:matchId/dismiss',
  authenticate,
  asyncHandler(async (req, res) => {
    const matchId = Number(req.params.matchId);
    const { rows } = await query('SELECT * FROM investor_matches WHERE id = $1', [matchId]);
    if (!rows[0]) {
      throw new AppError('Match record not found.', 404, 'MATCH_NOT_FOUND');
    }
    await assertStartupOwnership(rows[0].startup_id, req.user);

    const updated = await query(
      `UPDATE investor_matches SET status = 'dismissed', updated_at = NOW() WHERE id = $1 RETURNING *`,
      [matchId]
    );
    res.json({ match: updated.rows[0] });
  })
);

export default router;
