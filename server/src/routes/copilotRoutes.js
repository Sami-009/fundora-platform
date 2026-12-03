import express from 'express';
import { z } from 'zod';
import { query } from '../config/db.js';
import { asyncHandler, authenticate } from '../middleware/auth.js';
import { AppError, validate } from '../middleware/errorHandler.js';
import { assertStartupOwnership, logAgentAudit, resolveActiveStartupForUser } from '../services/ownershipService.js';
import { aiRuntime } from '../services/aiRuntime.js';

const router = express.Router();

const querySchema = z.object({
  conversationId: z.coerce.number().int().optional(),
  startupId: z.coerce.number().int().optional(),
  message: z.string().trim().min(1).max(4000),
});

router.get(
  '/conversations',
  authenticate,
  asyncHandler(async (req, res) => {
    const startup = await resolveActiveStartupForUser(req.user, req.query.startupId);
    const { rows: conversations } = await query(
      `SELECT * FROM copilot_conversations
       WHERE user_id = $1 ${startup ? 'AND (startup_id = $2 OR startup_id IS NULL)' : ''}
       ORDER BY updated_at DESC`,
      startup ? [req.user.id, startup.id] : [req.user.id]
    );

    const convIds = conversations.map((c) => c.id);
    let messages = [];
    if (convIds.length > 0) {
      const msgRes = await query(
        'SELECT * FROM copilot_messages WHERE conversation_id = ANY($1) ORDER BY created_at ASC, id ASC',
        [convIds]
      );
      messages = msgRes.rows;
    }

    res.json({
      startup,
      conversations: conversations.map((c) => ({
        ...c,
        messages: messages.filter((m) => m.conversation_id === c.id),
      })),
    });
  })
);

router.post(
  '/conversations',
  authenticate,
  asyncHandler(async (req, res) => {
    const startup = await resolveActiveStartupForUser(req.user, req.body?.startupId);
    const title = req.body?.title?.trim() || (startup ? `${startup.name} Strategy` : 'Fundraising Session');

    const { rows } = await query(
      `INSERT INTO copilot_conversations (startup_id, user_id, title)
       VALUES ($1, $2, $3) RETURNING *`,
      [startup ? startup.id : null, req.user.id, title]
    );

    res.status(201).json({ conversation: { ...rows[0], messages: [] } });
  })
);

router.post(
  '/query',
  authenticate,
  validate(querySchema),
  asyncHandler(async (req, res) => {
    const { conversationId, startupId, message } = req.body;
    const startup = startupId
      ? await assertStartupOwnership(startupId, req.user)
      : await resolveActiveStartupForUser(req.user);

    let convId = conversationId;
    if (convId) {
      const check = await query('SELECT * FROM copilot_conversations WHERE id = $1 AND user_id = $2', [
        convId,
        req.user.id,
      ]);
      if (!check.rows[0]) {
        throw new AppError('Conversation not found.', 404, 'CONVERSATION_NOT_FOUND');
      }
    } else {
      const created = await query(
        `INSERT INTO copilot_conversations (startup_id, user_id, title)
         VALUES ($1, $2, $3) RETURNING id`,
        [startup ? startup.id : null, req.user.id, message.slice(0, 60)]
      );
      convId = created.rows[0].id;
    }

    const userMsgRes = await query(
      `INSERT INTO copilot_messages (conversation_id, sender, content)
       VALUES ($1, 'user', $2) RETURNING *`,
      [convId, message]
    );

    const [historyRes, investorsRes, dealsRes, docsRes] = await Promise.all([
      query('SELECT sender, content FROM copilot_messages WHERE conversation_id = $1 ORDER BY id ASC', [convId]),
      query('SELECT id, name, firm, industries, stages, min_check, max_check FROM investors ORDER BY id ASC LIMIT 20'),
      startup
        ? query(
            `SELECT d.stage, d.target_amount, i.name AS investor_name, i.firm
             FROM crm_deals d JOIN investors i ON i.id = d.investor_id
             WHERE d.startup_id = $1`,
            [startup.id]
          )
        : Promise.resolve({ rows: [] }),
      startup
        ? query('SELECT id, file_name, category, summary FROM dataroom_documents WHERE startup_id = $1', [startup.id])
        : Promise.resolve({ rows: [] }),
    ]);

    const { reply, provider } = await aiRuntime.answerCopilotQuery({
      startup,
      investors: investorsRes.rows,
      deals: dealsRes.rows,
      dataroomDocs: docsRes.rows,
      history: historyRes.rows,
      question: message,
    });

    const assistantMsgRes = await query(
      `INSERT INTO copilot_messages (conversation_id, sender, content, metadata)
       VALUES ($1, 'assistant', $2, $3::jsonb) RETURNING *`,
      [convId, reply, JSON.stringify({ provider, startupId: startup?.id || null })]
    );

    await query('UPDATE copilot_conversations SET updated_at = NOW() WHERE id = $1', [convId]);

    await logAgentAudit({
      startupId: startup?.id || null,
      userId: req.user.id,
      agentName: 'Fundraising Copilot',
      toolName: 'copilot_context_query',
      action: 'Answered natural-language fundraising inquiry',
      provider,
      inputSummary: message.slice(0, 200),
      outputSummary: reply.slice(0, 250),
      status: 'success',
    });

    res.json({
      conversationId: convId,
      userMessage: userMsgRes.rows[0],
      assistantMessage: assistantMsgRes.rows[0],
    });
  })
);

export default router;
