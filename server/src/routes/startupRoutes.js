import express from 'express';
import { z } from 'zod';
import { query, withTransaction } from '../config/db.js';
import { asyncHandler, authenticate } from '../middleware/auth.js';
import { AppError, validate } from '../middleware/errorHandler.js';
import { assertStartupOwnership } from '../services/ownershipService.js';

const router = express.Router();

const startupSchema = z.object({
  name: z.string().trim().min(2).max(160),
  tagline: z.string().trim().max(255).optional().default(''),
  industry: z.string().trim().min(2).max(100),
  stage: z.string().trim().min(2).max(60),
  geography: z.string().trim().min(2).max(120).optional().default('United States'),
  target_raise: z.coerce.number().int().min(0).default(1500000),
  committed_amount: z.coerce.number().int().min(0).optional().default(0),
  pre_money_valuation: z.coerce.number().int().min(0).optional().default(10000000),
  business_model: z.string().trim().max(120).optional().default('B2B SaaS'),
  traction_summary: z.string().trim().max(2000).optional().default(''),
  pitch_summary: z.string().trim().max(4000).optional().default(''),
  website: z.string().trim().max(255).optional().default(''),
  is_public_marketplace: z.boolean().optional().default(true),
});

const teamMemberSchema = z.object({
  name: z.string().trim().min(2).max(120),
  role: z.string().trim().min(2).max(120),
  bio: z.string().trim().max(1000).optional().default(''),
  linkedin_url: z.string().trim().max(255).optional().default(''),
});

router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const { rows: startups } = await query(
      `SELECT * FROM startups WHERE owner_id = $1 ORDER BY updated_at DESC, id ASC`,
      [req.user.id]
    );

    const startupIds = startups.map((s) => s.id);
    let teamRows = [];
    if (startupIds.length > 0) {
      const teamRes = await query(
        `SELECT * FROM startup_team_members WHERE startup_id = ANY($1) ORDER BY id ASC`,
        [startupIds]
      );
      teamRows = teamRes.rows;
    }

    const enriched = startups.map((s) => ({
      ...s,
      team: teamRows.filter((t) => t.startup_id === s.id),
    }));

    res.json({ startups: enriched });
  })
);

router.post(
  '/',
  authenticate,
  validate(startupSchema),
  asyncHandler(async (req, res) => {
    const d = req.body;

    const startup = await withTransaction(async (client) => {
      const { rows } = await client.query(
        `INSERT INTO startups (
          owner_id, name, tagline, industry, stage, geography,
          target_raise, committed_amount, pre_money_valuation,
          business_model, traction_summary, pitch_summary, website, is_public_marketplace
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
        RETURNING *`,
        [
          req.user.id,
          d.name,
          d.tagline,
          d.industry,
          d.stage,
          d.geography,
          d.target_raise,
          d.committed_amount,
          d.pre_money_valuation,
          d.business_model,
          d.traction_summary,
          d.pitch_summary,
          d.website,
          d.is_public_marketplace,
        ]
      );

      const created = rows[0];

      // Auto-provision default AI agents for the newly created startup
      const defaultAgents = [
        ['Investor Research Agent', 'research', 'Analyzes venture portfolios, investment theses, and check-size alignment.', ['search_investors_tool']],
        ['Investor Match Agent', 'matching', 'Scores compatibility across industry, stage, geography, and check range.', ['search_investors_tool', 'score_compatibility_tool']],
        ['Outreach Preparation Agent', 'outreach', 'Drafts personalized outreach messages placed into the Founder Approval Queue.', ['draft_outreach_tool']],
        ['DataRoom & Pitch Agent', 'diligence', 'Evaluates pitch materials and answers diligence queries from uploaded docs.', ['query_dataroom_tool']],
      ];
      for (const [name, type, roleDesc, tools] of defaultAgents) {
        await client.query(
          `INSERT INTO agent_definitions (startup_id, name, agent_type, role_description, allowed_tools, status)
           VALUES ($1, $2, $3, $4, $5, 'active')`,
          [created.id, name, type, roleDesc, tools]
        );
      }

      return created;
    });

    res.status(201).json({ startup: { ...startup, team: [] } });
  })
);

router.put(
  '/:id',
  authenticate,
  validate(startupSchema.partial()),
  asyncHandler(async (req, res) => {
    const existing = await assertStartupOwnership(req.params.id, req.user);
    const d = { ...existing, ...req.body };

    const { rows } = await query(
      `UPDATE startups SET
        name = $1, tagline = $2, industry = $3, stage = $4, geography = $5,
        target_raise = $6, committed_amount = $7, pre_money_valuation = $8,
        business_model = $9, traction_summary = $10, pitch_summary = $11,
        website = $12, is_public_marketplace = $13, updated_at = NOW()
       WHERE id = $14 RETURNING *`,
      [
        d.name,
        d.tagline,
        d.industry,
        d.stage,
        d.geography,
        d.target_raise,
        d.committed_amount,
        d.pre_money_valuation,
        d.business_model,
        d.traction_summary,
        d.pitch_summary,
        d.website,
        d.is_public_marketplace,
        existing.id,
      ]
    );

    const { rows: team } = await query(
      'SELECT * FROM startup_team_members WHERE startup_id = $1 ORDER BY id ASC',
      [existing.id]
    );

    res.json({ startup: { ...rows[0], team } });
  })
);

router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const existing = await assertStartupOwnership(req.params.id, req.user);
    await query('DELETE FROM startups WHERE id = $1', [existing.id]);
    res.json({ deletedId: existing.id });
  })
);

router.post(
  '/:id/team',
  authenticate,
  validate(teamMemberSchema),
  asyncHandler(async (req, res) => {
    const existing = await assertStartupOwnership(req.params.id, req.user);
    const { name, role, bio, linkedin_url } = req.body;

    const { rows } = await query(
      `INSERT INTO startup_team_members (startup_id, name, role, bio, linkedin_url)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [existing.id, name, role, bio, linkedin_url]
    );

    res.status(201).json({ member: rows[0] });
  })
);

router.delete(
  '/:id/team/:memberId',
  authenticate,
  asyncHandler(async (req, res) => {
    const existing = await assertStartupOwnership(req.params.id, req.user);
    const memberId = Number(req.params.memberId);
    const { rowCount } = await query(
      'DELETE FROM startup_team_members WHERE id = $1 AND startup_id = $2',
      [memberId, existing.id]
    );
    if (!rowCount) {
      throw new AppError('Team member not found.', 404, 'TEAM_MEMBER_NOT_FOUND');
    }
    res.json({ deletedMemberId: memberId });
  })
);

export default router;
