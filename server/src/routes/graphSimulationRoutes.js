import express from 'express';
import { z } from 'zod';
import { query } from '../config/db.js';
import { asyncHandler, authenticate } from '../middleware/auth.js';
import { AppError, validate } from '../middleware/errorHandler.js';
import { assertStartupOwnership, resolveActiveStartupForUser } from '../services/ownershipService.js';

const router = express.Router();

const simulationSchema = z.object({
  startupId: z.coerce.number().int().optional(),
  name: z.string().trim().min(2).max(160),
  raiseAmount: z.coerce.number().int().min(0),
  preMoneyValuation: z.coerce.number().int().min(1),
  optionPoolPct: z.coerce.number().min(0).max(50).default(10),
  liquidationPreference: z.string().trim().max(40).default('1x Non-Participating'),
});

router.get(
  '/graph',
  authenticate,
  asyncHandler(async (req, res) => {
    const activeStartup = await resolveActiveStartupForUser(req.user, req.query.startupId);
    const [startupsRes, investorsRes, dealsRes, matchesRes, connectionsRes] = await Promise.all([
      query('SELECT id, name, industry, stage FROM startups ORDER BY id ASC LIMIT 8'),
      query('SELECT id, name, firm, investor_type, portfolio_companies FROM investors ORDER BY id ASC LIMIT 12'),
      activeStartup
        ? query('SELECT startup_id, investor_id, stage FROM crm_deals WHERE startup_id = $1', [activeStartup.id])
        : Promise.resolve({ rows: [] }),
      activeStartup
        ? query('SELECT startup_id, investor_id, match_score FROM investor_matches WHERE startup_id = $1', [activeStartup.id])
        : Promise.resolve({ rows: [] }),
      query('SELECT startup_id, investor_id, status FROM marketplace_connections ORDER BY id DESC LIMIT 20'),
    ]);

    const nodes = [];
    const edges = [];
    const orgSet = new Set();

    startupsRes.rows.forEach((s, idx) => {
      nodes.push({
        id: `startup-${s.id}`,
        type: 'startup',
        label: s.name,
        subtitle: `${s.stage} • ${s.industry}`,
        isPrimary: activeStartup?.id === s.id,
        tier: idx === 0 ? 0 : 1,
      });
    });

    investorsRes.rows.forEach((inv) => {
      nodes.push({
        id: `investor-${inv.id}`,
        type: 'investor',
        label: inv.name,
        subtitle: `${inv.firm} (${inv.investor_type})`,
      });

      const orgId = `org-${inv.firm.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      if (!orgSet.has(orgId)) {
        orgSet.add(orgId);
        nodes.push({
          id: orgId,
          type: 'organization',
          label: inv.firm,
          subtitle: inv.investor_type,
        });
      }

      edges.push({
        from: `investor-${inv.id}`,
        to: orgId,
        relation: 'partner_at',
      });
    });

    dealsRes.rows.forEach((d) => {
      edges.push({
        from: `startup-${d.startup_id}`,
        to: `investor-${d.investor_id}`,
        relation: `crm:${d.stage}`,
      });
    });

    matchesRes.rows.forEach((m) => {
      edges.push({
        from: `startup-${m.startup_id}`,
        to: `investor-${m.investor_id}`,
        relation: `match:${m.match_score}%`,
      });
    });

    connectionsRes.rows.forEach((c) => {
      if (c.startup_id && c.investor_id) {
        edges.push({
          from: `startup-${c.startup_id}`,
          to: `investor-${c.investor_id}`,
          relation: `marketplace:${c.status}`,
        });
      }
    });

    res.json({ activeStartup, nodes, edges });
  })
);

router.get(
  '/simulations',
  authenticate,
  asyncHandler(async (req, res) => {
    const startup = await resolveActiveStartupForUser(req.user, req.query.startupId);
    if (!startup) {
      return res.json({ startup: null, scenarios: [] });
    }

    const { rows } = await query(
      'SELECT * FROM simulation_scenarios WHERE startup_id = $1 ORDER BY created_at DESC',
      [startup.id]
    );
    res.json({ startup, scenarios: rows });
  })
);

router.post(
  '/simulations',
  authenticate,
  validate(simulationSchema),
  asyncHandler(async (req, res) => {
    const { startupId, name, raiseAmount, preMoneyValuation, optionPoolPct, liquidationPreference } = req.body;
    const startup = startupId
      ? await assertStartupOwnership(startupId, req.user)
      : await resolveActiveStartupForUser(req.user);

    if (!startup) {
      throw new AppError('Create a startup profile first.', 400, 'NO_STARTUP_PROFILE');
    }

    const postMoneyValuation = preMoneyValuation + raiseAmount;
    const investorDilutionPct = Number(((raiseAmount / postMoneyValuation) * 100).toFixed(2));
    const founderOwnershipPct = Number(Math.max(0, 100 - investorDilutionPct - optionPoolPct).toFixed(2));
    const prefMultiplier = liquidationPreference.startsWith('2x') ? 2 : 1;
    const liquidationWaterfallFloor = raiseAmount * prefMultiplier;

    const results = {
      postMoneyValuation,
      investorDilutionPct,
      founderOwnershipPct,
      optionPoolPct,
      liquidationWaterfallFloor,
      disclaimer: 'Educational fundraising simulation only — not financial, tax, or legal advice.',
    };

    const { rows } = await query(
      `INSERT INTO simulation_scenarios (
        startup_id, user_id, name, raise_amount, pre_money_valuation,
        option_pool_pct, liquidation_preference, results
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb) RETURNING *`,
      [
        startup.id,
        req.user.id,
        name,
        raiseAmount,
        preMoneyValuation,
        optionPoolPct,
        liquidationPreference,
        JSON.stringify(results),
      ]
    );

    res.status(201).json({ scenario: rows[0] });
  })
);

router.delete(
  '/simulations/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { rows } = await query('SELECT * FROM simulation_scenarios WHERE id = $1', [id]);
    if (!rows[0]) {
      throw new AppError('Scenario not found.', 404, 'SCENARIO_NOT_FOUND');
    }
    await assertStartupOwnership(rows[0].startup_id, req.user);

    await query('DELETE FROM simulation_scenarios WHERE id = $1', [id]);
    res.json({ deletedId: id });
  })
);

export default router;
