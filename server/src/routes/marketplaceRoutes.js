import express from 'express';
import { z } from 'zod';
import { query } from '../config/db.js';
import { asyncHandler, authenticate } from '../middleware/auth.js';
import { AppError, validate } from '../middleware/errorHandler.js';
import { resolveActiveStartupForUser } from '../services/ownershipService.js';

const router = express.Router();

const connectSchema = z.object({
  startupId: z.coerce.number().int().optional(),
  investorId: z.coerce.number().int().optional(),
  direction: z.enum(['startup_to_investor', 'investor_to_startup']).default('startup_to_investor'),
  message: z.string().trim().max(1000).optional().default('Interested in connecting on Fundora Marketplace.'),
});

router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const { search = '', stage = 'All', industry = 'All' } = req.query;

    const startupConds = ['is_public_marketplace = TRUE'];
    const startupParams = [];
    if (search) {
      startupParams.push(`%${search}%`);
      startupConds.push(`(name ILIKE $${startupParams.length} OR tagline ILIKE $${startupParams.length} OR industry ILIKE $${startupParams.length})`);
    }
    if (stage !== 'All') {
      startupParams.push(stage);
      startupConds.push(`stage = $${startupParams.length}`);
    }
    if (industry !== 'All') {
      startupParams.push(`%${industry}%`);
      startupConds.push(`industry ILIKE $${startupParams.length}`);
    }

    const invConds = [];
    const invParams = [];
    if (search) {
      invParams.push(`%${search}%`);
      invConds.push(`(name ILIKE $${invParams.length} OR firm ILIKE $${invParams.length} OR thesis ILIKE $${invParams.length})`);
    }
    if (stage !== 'All') {
      invParams.push(stage);
      invConds.push(`$${invParams.length} = ANY(stages)`);
    }
    if (industry !== 'All') {
      invParams.push(industry);
      invConds.push(`EXISTS (SELECT 1 FROM unnest(industries) AS ind WHERE ind ILIKE '%' || $${invParams.length} || '%')`);
    }

    const activeStartup = await resolveActiveStartupForUser(req.user);

    const [startupsRes, investorsRes, connectionsRes] = await Promise.all([
      query(
        `SELECT id, owner_id, name, tagline, industry, stage, geography, target_raise, committed_amount, traction_summary
         FROM startups WHERE ${startupConds.join(' AND ')} ORDER BY updated_at DESC`,
        startupParams
      ),
      query(
        `SELECT * FROM investors ${invConds.length ? `WHERE ${invConds.join(' AND ')}` : ''} ORDER BY id ASC`,
        invParams
      ),
      query(
        `SELECT c.*, s.name AS startup_name, i.name AS investor_name, i.firm AS investor_firm
         FROM marketplace_connections c
         LEFT JOIN startups s ON s.id = c.startup_id
         LEFT JOIN investors i ON i.id = c.investor_id
         WHERE c.requester_user_id = $1 OR s.owner_id = $1 OR i.owner_id = $1
         ORDER BY c.created_at DESC`,
        [req.user.id]
      ),
    ]);

    res.json({
      activeStartup,
      startups: startupsRes.rows,
      investors: investorsRes.rows,
      connections: connectionsRes.rows,
    });
  })
);

router.post(
  '/connect',
  authenticate,
  validate(connectSchema),
  asyncHandler(async (req, res) => {
    const { startupId, investorId, direction, message } = req.body;
    let resolvedStartupId = startupId;
    if (!resolvedStartupId) {
      const active = await resolveActiveStartupForUser(req.user);
      resolvedStartupId = active?.id || null;
    }

    if (!resolvedStartupId && !investorId) {
      throw new AppError('Specify a target investor or startup for connection.', 400, 'TARGET_REQUIRED');
    }

    const { rows } = await query(
      `INSERT INTO marketplace_connections (requester_user_id, startup_id, investor_id, direction, message, status)
       VALUES ($1, $2, $3, $4, $5, 'pending') RETURNING *`,
      [req.user.id, resolvedStartupId || null, investorId || null, direction, message]
    );

    res.status(201).json({ connection: rows[0] });
  })
);

router.patch(
  '/connections/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { status } = req.body || {};
    if (!['accepted', 'declined'].includes(status)) {
      throw new AppError('Status must be accepted or declined.', 400, 'INVALID_STATUS');
    }

    const { rows } = await query(
      `UPDATE marketplace_connections SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [status, id]
    );
    if (!rows[0]) {
      throw new AppError('Connection request not found.', 404, 'CONNECTION_NOT_FOUND');
    }

    res.json({ connection: rows[0] });
  })
);

export default router;
