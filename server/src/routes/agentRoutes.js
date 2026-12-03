import express from 'express';
import { z } from 'zod';
import { query } from '../config/db.js';
import { asyncHandler, authenticate } from '../middleware/auth.js';
import { AppError, validate } from '../middleware/errorHandler.js';
import { assertStartupOwnership, logAgentAudit, resolveActiveStartupForUser } from '../services/ownershipService.js';
import { agentTools } from '../services/agentTools.js';
import { aiRuntime } from '../services/aiRuntime.js';

const router = express.Router();

const agentCreateSchema = z.object({
  startupId: z.coerce.number().int().optional(),
  name: z.string().trim().min(2).max(120),
  agent_type: z.string().trim().min(2).max(60),
  role_description: z.string().trim().max(1000).default(''),
  allowed_tools: z.array(z.string().trim()).min(1),
});

const approvalDecisionSchema = z.object({
  decision: z.enum(['approve', 'reject']),
  subject: z.string().trim().max(255).optional(),
  draftContent: z.string().trim().min(1).optional(),
});

router.get(
  '/overview',
  authenticate,
  asyncHandler(async (req, res) => {
    const startup = await resolveActiveStartupForUser(req.user, req.query.startupId);
    if (!startup) {
      return res.json({
        startup: null,
        aiProvider: aiRuntime.getProviderStatus(),
        agents: [],
        tasks: [],
        approvals: [],
        auditLogs: [],
      });
    }

    const [agentsRes, tasksRes, approvalsRes, logsRes] = await Promise.all([
      query('SELECT * FROM agent_definitions WHERE startup_id = $1 ORDER BY id ASC', [startup.id]),
      query('SELECT * FROM agent_tasks WHERE startup_id = $1 ORDER BY created_at DESC LIMIT 20', [startup.id]),
      query(
        `SELECT r.*, i.name AS investor_name, i.firm AS investor_firm, i.email AS investor_email
         FROM approval_requests r
         LEFT JOIN investors i ON i.id = r.investor_id
         WHERE r.startup_id = $1
         ORDER BY CASE WHEN r.status = 'pending' THEN 0 ELSE 1 END, r.created_at DESC LIMIT 30`,
        [startup.id]
      ),
      query('SELECT * FROM agent_audit_logs WHERE startup_id = $1 ORDER BY created_at DESC LIMIT 40', [startup.id]),
    ]);

    res.json({
      startup,
      aiProvider: aiRuntime.getProviderStatus(),
      agents: agentsRes.rows,
      tasks: tasksRes.rows,
      approvals: approvalsRes.rows,
      auditLogs: logsRes.rows,
    });
  })
);

router.post(
  '/definitions',
  authenticate,
  validate(agentCreateSchema),
  asyncHandler(async (req, res) => {
    const { startupId, name, agent_type, role_description, allowed_tools } = req.body;
    const startup = startupId
      ? await assertStartupOwnership(startupId, req.user)
      : await resolveActiveStartupForUser(req.user);

    if (!startup) {
      throw new AppError('Create a startup profile first.', 400, 'NO_STARTUP_PROFILE');
    }

    const { rows } = await query(
      `INSERT INTO agent_definitions (startup_id, name, agent_type, role_description, allowed_tools, status)
       VALUES ($1, $2, $3, $4, $5, 'active')
       ON CONFLICT (startup_id, agent_type)
       DO UPDATE SET name = EXCLUDED.name, role_description = EXCLUDED.role_description, allowed_tools = EXCLUDED.allowed_tools
       RETURNING *`,
      [startup.id, name, agent_type, role_description, allowed_tools]
    );

    res.status(201).json({ agent: rows[0] });
  })
);

router.patch(
  '/definitions/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { rows } = await query('SELECT * FROM agent_definitions WHERE id = $1', [id]);
    if (!rows[0]) {
      throw new AppError('Agent definition not found.', 404, 'AGENT_NOT_FOUND');
    }
    await assertStartupOwnership(rows[0].startup_id, req.user);

    const status = req.body.status === 'paused' ? 'paused' : 'active';
    const updated = await query(
      'UPDATE agent_definitions SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );

    await logAgentAudit({
      startupId: rows[0].startup_id,
      userId: req.user.id,
      agentName: rows[0].name,
      toolName: 'agent_lifecycle_control',
      action: `Agent status updated to ${status}`,
      provider: 'system-control',
      status: 'success',
    });

    res.json({ agent: updated.rows[0] });
  })
);

/**
 * Orchestrates the primary Autonomous Fundraising Workflow:
 * 1. Research Agent retrieves investors via controlled tool.
 * 2. Matching Agent scores compatibility & persists matches.
 * 3. Top match is prepared for Outreach via Approval Gate (never auto-sent).
 */
router.post(
  '/workflow/run',
  authenticate,
  asyncHandler(async (req, res) => {
    const { startupId, goal = 'Discover top compatible investors and prepare outreach draft for review' } = req.body || {};
    const startup = startupId
      ? await assertStartupOwnership(startupId, req.user)
      : await resolveActiveStartupForUser(req.user);

    if (!startup) {
      throw new AppError('Create a startup profile first.', 400, 'NO_STARTUP_PROFILE');
    }

    const providerStatus = aiRuntime.getProviderStatus();

    // Check active outreach agent permission
    const { rows: agentDefs } = await query(
      'SELECT * FROM agent_definitions WHERE startup_id = $1',
      [startup.id]
    );
    const outreachAgent = agentDefs.find((a) => a.agent_type === 'outreach');
    if (outreachAgent && outreachAgent.status === 'paused') {
      await logAgentAudit({
        startupId: startup.id,
        userId: req.user.id,
        agentName: outreachAgent.name,
        toolName: 'draft_outreach_tool',
        action: 'Blocked execution because Outreach Agent is paused',
        provider: providerStatus.activeProvider,
        status: 'blocked',
      });
      throw new AppError('Outreach Preparation Agent is currently paused. Activate it to run this workflow.', 409, 'AGENT_PAUSED');
    }

    const taskRes = await query(
      `INSERT INTO agent_tasks (startup_id, user_id, agent_type, title, input_payload, status, ai_provider)
       VALUES ($1, $2, 'orchestrator', $3, $4::jsonb, 'running', $5) RETURNING *`,
      [startup.id, req.user.id, goal, JSON.stringify({ startupId: startup.id }), providerStatus.activeProvider]
    );
    const task = taskRes.rows[0];

    try {
      const investors = await agentTools.searchInvestorsTool({
        startup,
        userId: req.user.id,
        filters: {},
      });

      const ranked = await agentTools.scoreCompatibilityTool({
        startup,
        userId: req.user.id,
        investors,
      });

      const topCandidate = ranked[0];
      let approval = null;
      if (topCandidate) {
        const deal = await agentTools.addApprovedMatchToCrmTool({
          startup,
          investor: topCandidate.investor,
          matchScore: topCandidate.match_score,
          userId: req.user.id,
        });

        const drafted = await agentTools.draftOutreachForApprovalTool({
          startup,
          investor: topCandidate.investor,
          dealId: deal.id,
          userId: req.user.id,
          founderName: req.user.name,
          taskId: task.id,
        });
        approval = drafted.approval;
      }

      const summary = topCandidate
        ? `Scored ${ranked.length} investors. Top candidate: ${topCandidate.investor.firm} (${topCandidate.match_score}% fit). Outreach draft queued at Founder Approval Gate.`
        : 'No investors indexed in database yet.';

      const finalStatus = approval ? 'awaiting_approval' : 'completed';
      const updatedTask = await query(
        `UPDATE agent_tasks SET status = $1, result_summary = $2, completed_at = NOW() WHERE id = $3 RETURNING *`,
        [finalStatus, summary, task.id]
      );

      res.status(201).json({
        task: updatedTask.rows[0],
        topMatches: ranked.slice(0, 3),
        approval,
      });
    } catch (err) {
      await query(
        `UPDATE agent_tasks SET status = 'failed', error_message = $1, completed_at = NOW() WHERE id = $2`,
        [err.message, task.id]
      );
      throw err;
    }
  })
);

router.post(
  '/approvals/:id/decision',
  authenticate,
  validate(approvalDecisionSchema),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { decision, subject, draftContent } = req.body;

    const { rows } = await query('SELECT * FROM approval_requests WHERE id = $1', [id]);
    const approval = rows[0];
    if (!approval) {
      throw new AppError('Approval request not found.', 404, 'APPROVAL_NOT_FOUND');
    }
    await assertStartupOwnership(approval.startup_id, req.user);

    const nextSubject = subject || approval.subject;
    const nextContent = draftContent || approval.draft_content;
    const nextStatus = decision === 'approve' ? 'executed' : 'rejected';

    const updated = await query(
      `UPDATE approval_requests
       SET subject = $1, draft_content = $2, status = $3, reviewed_at = NOW()
       WHERE id = $4 RETURNING *`,
      [nextSubject, nextContent, nextStatus, id]
    );

    if (decision === 'approve' && approval.deal_id) {
      await query(
        `UPDATE crm_deals
         SET stage = CASE WHEN stage = 'discovery' THEN 'outreach' ELSE stage END, updated_at = NOW()
         WHERE id = $1`,
        [approval.deal_id]
      );

      await query(
        `INSERT INTO crm_activities (deal_id, startup_id, user_id, activity_type, title, details)
         VALUES ($1, $2, $3, 'outreach', $4, $5)`,
        [
          approval.deal_id,
          approval.startup_id,
          req.user.id,
          `Founder Approved & Dispatched: ${nextSubject}`,
          nextContent.slice(0, 600),
        ]
      );
    }

    if (approval.task_id) {
      await query(
        `UPDATE agent_tasks SET status = 'completed', completed_at = NOW() WHERE id = $1`,
        [approval.task_id]
      );
    }

    await logAgentAudit({
      startupId: approval.startup_id,
      userId: req.user.id,
      agentName: 'Founder Supervisory Gate',
      toolName: 'human_approval_decision',
      action: decision === 'approve' ? 'Approved & executed outreach action' : 'Rejected AI outreach draft',
      provider: 'human-in-the-loop',
      inputSummary: `Approval #${id}`,
      outputSummary: nextStatus,
      status: decision === 'approve' ? 'success' : 'blocked',
    });

    res.json({ approval: updated.rows[0] });
  })
);

export default router;
