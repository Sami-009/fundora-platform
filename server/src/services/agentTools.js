import { query } from '../config/db.js';
import { aiRuntime } from './aiRuntime.js';
import { logAgentAudit } from './ownershipService.js';

/**
 * Controlled tool layer for Fundora AI Agents.
 * Agents invoke strictly typed, ownership-checked tools instead of raw SQL.
 */
export const calculateCompatibilityBreakdown = (startup, investor) => {
  const startupIndustry = (startup.industry || '').toLowerCase();
  const invIndustries = (investor.industries || []).map((i) => i.toLowerCase());
  let industryScore = 12;
  if (invIndustries.some((i) => i === startupIndustry)) {
    industryScore = 35;
  } else if (
    invIndustries.some(
      (i) =>
        i.includes(startupIndustry) ||
        startupIndustry.includes(i) ||
        (startupIndustry.includes('ai') && i.includes('ai')) ||
        (startupIndustry.includes('saas') && i.includes('saas'))
    )
  ) {
    industryScore = 27;
  }

  const invStages = (investor.stages || []).map((s) => s.toLowerCase());
  const startupStage = (startup.stage || '').toLowerCase();
  const stageScore = invStages.includes(startupStage) ? 25 : invStages.length > 0 ? 10 : 15;

  const raise = Number(startup.target_raise || 0);
  const minCheck = Number(investor.min_check || 0);
  const maxCheck = Number(investor.max_check || 0);
  let checkScore = 10;
  if (raise > 0 && maxCheck > 0) {
    // Healthy single check is typically 10% to 100% of the round or within [minCheck, maxCheck * 2]
    if (raise >= minCheck && raise <= maxCheck * 2.5) {
      checkScore = 25;
    } else if (maxCheck >= raise * 0.1 && minCheck <= raise) {
      checkScore = 19;
    }
  }

  const startupGeo = (startup.geography || '').toLowerCase();
  const invGeo = (investor.geography || '').toLowerCase();
  let geoScore = 6;
  if (invGeo.includes('global') || invGeo === startupGeo || invGeo.includes(startupGeo) || startupGeo.includes(invGeo)) {
    geoScore = 15;
  }

  const total = Math.min(99, Math.max(25, industryScore + stageScore + checkScore + geoScore));

  return {
    total,
    industryScore,
    stageScore,
    checkScore,
    geoScore,
  };
};

export const agentTools = {
  async searchInvestorsTool({ startup, userId, filters = {} }) {
    const conditions = [];
    const params = [];

    if (filters.stage) {
      params.push(filters.stage);
      conditions.push(`$${params.length} = ANY(stages)`);
    }
    if (filters.geography) {
      params.push(`%${filters.geography}%`);
      conditions.push(`(geography ILIKE $${params.length} OR geography ILIKE '%Global%')`);
    }
    if (filters.industry) {
      params.push(filters.industry);
      conditions.push(`EXISTS (SELECT 1 FROM unnest(industries) AS ind WHERE ind ILIKE '%' || $${params.length} || '%')`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const { rows } = await query(`SELECT * FROM investors ${whereClause} ORDER BY id ASC LIMIT 50`, params);

    await logAgentAudit({
      startupId: startup.id,
      userId,
      agentName: 'Investor Research Agent',
      toolName: 'search_investors_tool',
      action: 'Queried indexed investor catalog with filters',
      provider: aiRuntime.getProviderStatus().activeProvider,
      inputSummary: JSON.stringify(filters),
      outputSummary: `Retrieved ${rows.length} investor records`,
      status: 'success',
    });

    return rows;
  },

  async scoreCompatibilityTool({ startup, userId, investors }) {
    const ranked = [];

    for (const investor of investors) {
      const breakdown = calculateCompatibilityBreakdown(startup, investor);
      const { explanation, provider } = await aiRuntime.explainInvestorMatch(startup, investor, breakdown);

      const { rows } = await query(
        `INSERT INTO investor_matches (startup_id, investor_id, match_score, score_breakdown, explanation, status)
         VALUES ($1, $2, $3, $4::jsonb, $5, COALESCE((SELECT status FROM investor_matches WHERE startup_id=$1 AND investor_id=$2), 'suggested'))
         ON CONFLICT (startup_id, investor_id)
         DO UPDATE SET
           match_score = EXCLUDED.match_score,
           score_breakdown = EXCLUDED.score_breakdown,
           explanation = EXCLUDED.explanation,
           updated_at = NOW()
         RETURNING *`,
        [startup.id, investor.id, breakdown.total, JSON.stringify(breakdown), explanation]
      );

      ranked.push({
        ...rows[0],
        investor,
        provider,
      });
    }

    ranked.sort((a, b) => b.match_score - a.match_score);

    await logAgentAudit({
      startupId: startup.id,
      userId,
      agentName: 'Investor Match Agent',
      toolName: 'score_compatibility_tool',
      action: 'Computed multi-dimensional investor compatibility scores',
      provider: ranked[0]?.provider || 'local-harness-engine',
      inputSummary: `Startup #${startup.id} (${startup.industry}, ${startup.stage}) vs ${investors.length} investors`,
      outputSummary: `Ranked ${ranked.length} matches. Top score: ${ranked[0]?.match_score || 0}%`,
      status: 'success',
    });

    return ranked;
  },

  async addApprovedMatchToCrmTool({ startup, investor, matchScore, userId }) {
    const { rows: dealRows } = await query(
      `INSERT INTO crm_deals (startup_id, investor_id, stage, target_amount, match_score, priority, notes)
       VALUES ($1, $2, 'discovery', $3, $4, $5, $6)
       ON CONFLICT (startup_id, investor_id)
       DO UPDATE SET match_score = COALESCE(EXCLUDED.match_score, crm_deals.match_score), updated_at = NOW()
       RETURNING *`,
      [
        startup.id,
        investor.id,
        Math.min(Number(startup.target_raise || 1000000), Number(investor.max_check || 1000000)),
        matchScore || null,
        matchScore >= 85 ? 'high' : 'medium',
        `Approved from Investor Match AI (${matchScore || 'N/A'}% compatibility).`,
      ]
    );
    const deal = dealRows[0];

    await query(
      `UPDATE investor_matches SET status = 'in_crm', updated_at = NOW()
       WHERE startup_id = $1 AND investor_id = $2`,
      [startup.id, investor.id]
    );

    await query(
      `INSERT INTO crm_activities (deal_id, startup_id, user_id, activity_type, title, details)
       VALUES ($1, $2, $3, 'stage_change', $4, $5)`,
      [
        deal.id,
        startup.id,
        userId,
        `Investor approved into CRM Pipeline (${investor.firm})`,
        `${investor.name} added to Discovery stage after founder review.`,
      ]
    );

    await logAgentAudit({
      startupId: startup.id,
      userId,
      agentName: 'Investor Match Agent',
      toolName: 'create_crm_deal_tool',
      action: 'Created CRM deal record after founder match approval',
      provider: 'system-workflow',
      inputSummary: `Investor #${investor.id} (${investor.firm})`,
      outputSummary: `CRM Deal #${deal.id} created in stage discovery`,
      status: 'success',
    });

    return deal;
  },

  async draftOutreachForApprovalTool({ startup, investor, dealId = null, userId, founderName, taskId = null }) {
    const { subject, body, provider } = await aiRuntime.draftInvestorOutreach(startup, investor, founderName);

    const { rows } = await query(
      `INSERT INTO approval_requests (
        startup_id, user_id, investor_id, deal_id, task_id,
        action_type, subject, draft_content, rationale, status
      ) VALUES ($1, $2, $3, $4, $5, 'outreach_email', $6, $7, $8, 'pending')
      RETURNING *`,
      [
        startup.id,
        userId,
        investor.id,
        dealId,
        taskId,
        subject,
        body,
        `Prepared personalized outreach for ${investor.name} (${investor.firm}). Requires explicit founder approval before execution.`,
      ]
    );

    const approval = rows[0];

    if (dealId) {
      await query(
        `INSERT INTO crm_activities (deal_id, startup_id, user_id, activity_type, title, details)
         VALUES ($1, $2, $3, 'ai_draft', $4, $5)`,
        [
          dealId,
          startup.id,
          userId,
          `AI Outreach Draft queued for Founder Approval`,
          `Subject: ${subject}`,
        ]
      );
    }

    await logAgentAudit({
      startupId: startup.id,
      userId,
      agentName: 'Outreach Preparation Agent',
      toolName: 'draft_outreach_tool',
      action: 'Synthesized personalized outreach and paused at Founder Approval Gate',
      provider,
      inputSummary: `Target: ${investor.name} (${investor.firm})`,
      outputSummary: `Approval Request #${approval.id} created (status: pending)`,
      status: 'awaiting_approval',
    });

    return { approval, provider };
  },
};
