import express from 'express';
import { z } from 'zod';
import { query } from '../config/db.js';
import { asyncHandler, authenticate } from '../middleware/auth.js';
import { AppError, validate } from '../middleware/errorHandler.js';
import { assertStartupOwnership, resolveActiveStartupForUser } from '../services/ownershipService.js';

const router = express.Router();

const VALID_STAGES = ['discovery', 'outreach', 'meeting', 'diligence', 'term_sheet', 'closed', 'passed'];

const createDealSchema = z.object({
  startupId: z.coerce.number().int().optional(),
  investorId: z.coerce.number().int(),
  stage: z.enum(VALID_STAGES).optional().default('discovery'),
  targetAmount: z.coerce.number().int().min(0).optional().default(500000),
  priority: z.enum(['low', 'medium', 'high']).optional().default('medium'),
  notes: z.string().max(2000).optional().default(''),
});

const updateDealSchema = z.object({
  stage: z.enum(VALID_STAGES).optional(),
  targetAmount: z.coerce.number().int().min(0).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  notes: z.string().max(2000).optional(),
  nextFollowUpAt: z.string().nullable().optional(),
});

const activitySchema = z.object({
  activityType: z.enum(['note', 'meeting', 'outreach', 'follow_up']),
  title: z.string().trim().min(2).max(200),
  details: z.string().trim().max(2000).optional().default(''),
  dueDate: z.string().nullable().optional(),
});

router.get(
  '/deals',
  authenticate,
  asyncHandler(async (req, res) => {
    const startup = await resolveActiveStartupForUser(req.user, req.query.startupId);
    if (!startup) {
      return res.json({ startup: null, deals: [] });
    }

    const { rows: deals } = await query(
      `SELECT d.*,
              i.name AS investor_name,
              i.firm AS investor_firm,
              i.email AS investor_email,
              i.industries AS investor_industries,
              i.stages AS investor_stages,
              i.min_check,
              i.max_check
       FROM crm_deals d
       JOIN investors i ON i.id = d.investor_id
       WHERE d.startup_id = $1
       ORDER BY d.updated_at DESC, d.id ASC`,
      [startup.id]
    );

    const dealIds = deals.map((d) => d.id);
    let activities = [];
    if (dealIds.length > 0) {
      const actRes = await query(
        `SELECT * FROM crm_activities WHERE deal_id = ANY($1) ORDER BY created_at DESC`,
        [dealIds]
      );
      activities = actRes.rows;
    }

    const enriched = deals.map((deal) => ({
      ...deal,
      activities: activities.filter((a) => a.deal_id === deal.id),
    }));

    res.json({ startup, deals: enriched });
  })
);

router.post(
  '/deals',
  authenticate,
  validate(createDealSchema),
  asyncHandler(async (req, res) => {
    const { startupId, investorId, stage, targetAmount, priority, notes } = req.body;
    const startup = startupId
      ? await assertStartupOwnership(startupId, req.user)
      : await resolveActiveStartupForUser(req.user);

    if (!startup) {
      throw new AppError('Create a startup profile before adding CRM deals.', 400, 'NO_STARTUP_PROFILE');
    }

    const invCheck = await query('SELECT id, name, firm FROM investors WHERE id = $1', [investorId]);
    if (!invCheck.rows[0]) {
      throw new AppError('Investor not found.', 404, 'INVESTOR_NOT_FOUND');
    }

    const { rows } = await query(
      `INSERT INTO crm_deals (startup_id, investor_id, stage, target_amount, priority, notes)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (startup_id, investor_id)
       DO UPDATE SET stage = EXCLUDED.stage, target_amount = EXCLUDED.target_amount, priority = EXCLUDED.priority, notes = EXCLUDED.notes, updated_at = NOW()
       RETURNING *`,
      [startup.id, investorId, stage, targetAmount, priority, notes]
    );

    const deal = rows[0];
    await query(
      `INSERT INTO crm_activities (deal_id, startup_id, user_id, activity_type, title, details)
       VALUES ($1, $2, $3, 'stage_change', $4, $5)`,
      [
        deal.id,
        startup.id,
        req.user.id,
        `Added ${invCheck.rows[0].firm} to ${stage}`,
        notes || 'Deal created in Fundraising CRM.',
      ]
    );

    res.status(201).json({ deal });
  })
);

router.patch(
  '/deals/:id',
  authenticate,
  validate(updateDealSchema),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { rows: existingRows } = await query('SELECT * FROM crm_deals WHERE id = $1', [id]);
    const existing = existingRows[0];
    if (!existing) {
      throw new AppError('CRM deal not found.', 404, 'DEAL_NOT_FOUND');
    }
    await assertStartupOwnership(existing.startup_id, req.user);

    const nextStage = req.body.stage ?? existing.stage;
    const nextAmount = req.body.targetAmount ?? existing.target_amount;
    const nextPriority = req.body.priority ?? existing.priority;
    const nextNotes = req.body.notes ?? existing.notes;
    const nextFollowUp =
      req.body.nextFollowUpAt !== undefined ? req.body.nextFollowUpAt : existing.next_follow_up_at;

    const { rows } = await query(
      `UPDATE crm_deals SET
        stage = $1, target_amount = $2, priority = $3, notes = $4, next_follow_up_at = $5, updated_at = NOW()
       WHERE id = $6 RETURNING *`,
      [nextStage, nextAmount, nextPriority, nextNotes, nextFollowUp, id]
    );

    if (req.body.stage && req.body.stage !== existing.stage) {
      await query(
        `INSERT INTO crm_activities (deal_id, startup_id, user_id, activity_type, title, details)
         VALUES ($1, $2, $3, 'stage_change', $4, $5)`,
        [
          id,
          existing.startup_id,
          req.user.id,
          `Stage moved: ${existing.stage} -> ${nextStage}`,
          'Updated via Fundraising CRM pipeline.',
        ]
      );
    }

    res.json({ deal: rows[0] });
  })
);

router.delete(
  '/deals/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { rows } = await query('SELECT * FROM crm_deals WHERE id = $1', [id]);
    if (!rows[0]) {
      throw new AppError('CRM deal not found.', 404, 'DEAL_NOT_FOUND');
    }
    await assertStartupOwnership(rows[0].startup_id, req.user);

    await query('DELETE FROM crm_deals WHERE id = $1', [id]);
    res.json({ deletedId: id });
  })
);

router.post(
  '/deals/:id/activities',
  authenticate,
  validate(activitySchema),
  asyncHandler(async (req, res) => {
    const dealId = Number(req.params.id);
    const { rows: dealRows } = await query('SELECT * FROM crm_deals WHERE id = $1', [dealId]);
    if (!dealRows[0]) {
      throw new AppError('CRM deal not found.', 404, 'DEAL_NOT_FOUND');
    }
    await assertStartupOwnership(dealRows[0].startup_id, req.user);

    const { activityType, title, details, dueDate } = req.body;
    const { rows } = await query(
      `INSERT INTO crm_activities (deal_id, startup_id, user_id, activity_type, title, details, due_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [dealId, dealRows[0].startup_id, req.user.id, activityType, title, details, dueDate || null]
    );

    if (activityType === 'follow_up' && dueDate) {
      await query('UPDATE crm_deals SET next_follow_up_at = $1, updated_at = NOW() WHERE id = $2', [
        dueDate,
        dealId,
      ]);
    }

    res.status(201).json({ activity: rows[0] });
  })
);

router.patch(
  '/activities/:activityId',
  authenticate,
  asyncHandler(async (req, res) => {
    const activityId = Number(req.params.activityId);
    const { rows: actRows } = await query('SELECT * FROM crm_activities WHERE id = $1', [activityId]);
    if (!actRows[0]) {
      throw new AppError('Activity not found.', 404, 'ACTIVITY_NOT_FOUND');
    }
    await assertStartupOwnership(actRows[0].startup_id, req.user);

    const completed = typeof req.body.completed === 'boolean' ? req.body.completed : !actRows[0].completed;
    const { rows } = await query(
      'UPDATE crm_activities SET completed = $1 WHERE id = $2 RETURNING *',
      [completed, activityId]
    );

    res.json({ activity: rows[0] });
  })
);

export default router;
