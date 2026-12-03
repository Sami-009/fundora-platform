import { query } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';

export const logAgentAudit = async ({
  startupId = null,
  userId = null,
  agentName,
  toolName,
  action,
  provider = 'local-harness-engine',
  inputSummary = '',
  outputSummary = '',
  status = 'success',
}) => {
  const { rows } = await query(
    `INSERT INTO agent_audit_logs (
      startup_id, user_id, agent_name, tool_name, action,
      provider, input_summary, output_summary, status
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
    [
      startupId,
      userId,
      agentName,
      toolName,
      action,
      provider,
      String(inputSummary).slice(0, 1000),
      String(outputSummary).slice(0, 1500),
      status,
    ]
  );
  return rows[0];
};

export const assertStartupOwnership = async (startupId, user) => {
  const id = Number(startupId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError('Valid startupId is required.', 400, 'INVALID_STARTUP_ID');
  }

  const { rows } = await query('SELECT * FROM startups WHERE id = $1', [id]);
  if (!rows[0]) {
    throw new AppError('Startup profile not found.', 404, 'STARTUP_NOT_FOUND');
  }

  if (rows[0].owner_id !== user.id && user.role !== 'admin') {
    throw new AppError('You do not have permission to access or modify this startup.', 403, 'FORBIDDEN_STARTUP');
  }

  return rows[0];
};

export const resolveActiveStartupForUser = async (user, requestedStartupId = null) => {
  if (requestedStartupId) {
    return assertStartupOwnership(requestedStartupId, user);
  }

  const { rows } = await query(
    'SELECT * FROM startups WHERE owner_id = $1 ORDER BY updated_at DESC, id ASC LIMIT 1',
    [user.id]
  );

  return rows[0] || null;
};
