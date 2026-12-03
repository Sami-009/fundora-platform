import express from 'express';
import { query } from '../config/db.js';
import { asyncHandler, authenticate } from '../middleware/auth.js';
import { resolveActiveStartupForUser } from '../services/ownershipService.js';
import { aiRuntime } from '../services/aiRuntime.js';

const router = express.Router();

router.get(
  '/summary',
  authenticate,
  asyncHandler(async (req, res) => {
    const startupId = req.query.startupId ? Number(req.query.startupId) : null;
    const activeStartup = await resolveActiveStartupForUser(req.user, startupId);

    const [startupsCountRes, investorsCountRes] = await Promise.all([
      query('SELECT COUNT(*)::int AS total FROM startups'),
      query('SELECT COUNT(*)::int AS total FROM investors'),
    ]);

    if (!activeStartup) {
      return res.json({
        activeStartup: null,
        metrics: {
          totalStartups: startupsCountRes.rows[0].total,
          totalInvestors: investorsCountRes.rows[0].total,
          activePipelineCount: 0,
          activePipelineValue: 0,
          pendingFollowUps: 0,
          pendingApprovals: 0,
          committedAmount: 0,
          targetRaise: 0,
          fundingProgressPct: 0,
        },
        stageBreakdown: [],
        recentActivities: [],
        recommendations: [
          {
            id: 'create-profile',
            title: 'Create your startup profile',
            description: 'Define your industry, stage, and target raise to unlock Investor Match AI and Copilot.',
            targetTab: 'startups',
          },
        ],
        aiProvider: aiRuntime.getProviderStatus(),
      });
    }

    const [dealsRes, pendingTasksRes, approvalsRes, activitiesRes, topMatchesRes] = await Promise.all([
      query(
        `SELECT stage, COUNT(*)::int AS count, COALESCE(SUM(target_amount), 0)::bigint AS amount
         FROM crm_deals WHERE startup_id = $1 GROUP BY stage`,
        [activeStartup.id]
      ),
      query(
        `SELECT COUNT(*)::int AS total FROM crm_activities
         WHERE startup_id = $1 AND activity_type = 'follow_up' AND completed = FALSE`,
        [activeStartup.id]
      ),
      query(
        `SELECT COUNT(*)::int AS total FROM approval_requests
         WHERE startup_id = $1 AND status = 'pending'`,
        [activeStartup.id]
      ),
      query(
        `SELECT a.*, d.stage AS deal_stage, i.name AS investor_name, i.firm AS investor_firm
         FROM crm_activities a
         LEFT JOIN crm_deals d ON d.id = a.deal_id
         LEFT JOIN investors i ON i.id = d.investor_id
         WHERE a.startup_id = $1
         ORDER BY a.created_at DESC
         LIMIT 8`,
        [activeStartup.id]
      ),
      query(
        `SELECT m.id, m.match_score, m.explanation, m.status, i.name, i.firm
         FROM investor_matches m
         JOIN investors i ON i.id = m.investor_id
         WHERE m.startup_id = $1
         ORDER BY m.match_score DESC
         LIMIT 3`,
        [activeStartup.id]
      ),
    ]);

    const activeDealsCount = dealsRes.rows
      .filter((r) => r.stage !== 'passed')
      .reduce((sum, r) => sum + r.count, 0);

    const activePipelineValue = dealsRes.rows
      .filter((r) => r.stage !== 'passed')
      .reduce((sum, r) => sum + Number(r.amount), 0);

    const targetRaise = Number(activeStartup.target_raise || 0);
    const committedAmount = Number(activeStartup.committed_amount || 0);
    const fundingProgressPct = targetRaise > 0 ? Math.min(100, Math.round((committedAmount / targetRaise) * 100)) : 0;

    const recommendations = [];
    if (approvalsRes.rows[0].total > 0) {
      recommendations.push({
        id: 'pending-approvals',
        title: `${approvalsRes.rows[0].total} outreach draft(s) awaiting your approval`,
        description: 'Review and approve AI-prepared investor communications in Autonomous Factory.',
        targetTab: 'factory',
      });
    }
    if (topMatchesRes.rows.length === 0) {
      recommendations.push({
        id: 'run-match',
        title: 'Run Investor Match AI scan',
        description: `Score ${investorsCountRes.rows[0].total} investors against ${activeStartup.name} (${activeStartup.stage}).`,
        targetTab: 'matching',
      });
    } else {
      const top = topMatchesRes.rows[0];
      recommendations.push({
        id: 'top-match',
        title: `Top Match: ${top.firm} (${top.match_score}% fit)`,
        description: top.explanation.slice(0, 120),
        targetTab: 'matching',
      });
    }
    if (pendingTasksRes.rows[0].total > 0) {
      recommendations.push({
        id: 'follow-ups',
        title: `${pendingTasksRes.rows[0].total} pending investor follow-up(s)`,
        description: 'Open Fundraising CRM to complete scheduled follow-ups and log notes.',
        targetTab: 'crm',
      });
    }

    res.json({
      activeStartup,
      metrics: {
        totalStartups: startupsCountRes.rows[0].total,
        totalInvestors: investorsCountRes.rows[0].total,
        activePipelineCount: activeDealsCount,
        activePipelineValue,
        pendingFollowUps: pendingTasksRes.rows[0].total,
        pendingApprovals: approvalsRes.rows[0].total,
        committedAmount,
        targetRaise,
        fundingProgressPct,
      },
      stageBreakdown: dealsRes.rows.map((r) => ({
        stage: r.stage,
        count: r.count,
        amount: Number(r.amount),
      })),
      recentActivities: activitiesRes.rows,
      recommendations,
      aiProvider: aiRuntime.getProviderStatus(),
    });
  })
);

export default router;
