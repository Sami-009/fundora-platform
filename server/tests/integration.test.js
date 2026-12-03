import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createApp } from '../src/index.js';
import { pool } from '../src/config/db.js';
import { runMigrations } from '../src/db/migrate.js';

let server;
let baseUrl;

test.before(async () => {
  await runMigrations();
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      baseUrl = `http://127.0.0.1:${server.address().port}/api`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await pool.end();
});

test('Full-stack API, PostgreSQL CRUD, Ownership Isolation, File Upload, and AI Workflow Integration', async () => {
  // 1. Health check
  const health = await fetch(`${baseUrl}/health`).then((r) => r.json());
  assert.equal(health.status, 'ok');
  assert.equal(health.database, 'connected');

  // 2. Unauthenticated access rejected
  const unauthRes = await fetch(`${baseUrl}/dashboard/summary`);
  assert.equal(unauthRes.status, 401);

  // 3. Register User A & User B
  const ts = Date.now();
  const emailA = `testfounder_${ts}@fundora.ai`;
  const emailB = `otherfounder_${ts}@fundora.ai`;

  const regA = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test Founder A', email: emailA, password: 'Password123!', role: 'founder' }),
  });
  assert.equal(regA.status, 201);
  const dataA = await regA.json();
  assert.ok(dataA.token);
  const headersA = { Authorization: `Bearer ${dataA.token}`, 'Content-Type': 'application/json' };

  const regB = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Other Founder B', email: emailB, password: 'Password123!', role: 'founder' }),
  });
  assert.equal(regB.status, 201);
  const dataB = await regB.json();
  const headersB = { Authorization: `Bearer ${dataB.token}`, 'Content-Type': 'application/json' };

  try {
    // 4. Startup CRUD + Team member CRUD
    const createStartup = await fetch(`${baseUrl}/startups`, {
      method: 'POST',
      headers: headersA,
      body: JSON.stringify({
        name: `TestVenture ${ts}`,
        tagline: 'AI diligence automation',
        industry: 'AI & SaaS',
        stage: 'Seed',
        geography: 'United States',
        target_raise: 2000000,
        committed_amount: 500000,
        pre_money_valuation: 12000000,
        traction_summary: '$30K MRR, 15 enterprise pilots',
        pitch_summary: 'Problem: slow investor diligence. Market: $12B TAM. Revenue: B2B SaaS subscription.',
      }),
    });
    assert.equal(createStartup.status, 201);
    const { startup } = await createStartup.json();
    assert.equal(startup.industry, 'AI & SaaS');

    // Ownership isolation check: User B must receive 403 trying to update User A's startup
    const hijackRes = await fetch(`${baseUrl}/startups/${startup.id}`, {
      method: 'PUT',
      headers: headersB,
      body: JSON.stringify({ name: 'Hijacked Name' }),
    });
    assert.equal(hijackRes.status, 403);

    // 5. Investor CRUD + Match AI run + Approve into CRM
    const createInv = await fetch(`${baseUrl}/investors`, {
      method: 'POST',
      headers: headersA,
      body: JSON.stringify({
        name: 'Test Partner',
        firm: `Signal VC ${ts}`,
        industries: ['AI & SaaS'],
        stages: ['Seed'],
        geography: 'United States',
        min_check: 500000,
        max_check: 2500000,
        thesis: 'Enterprise AI workflow automation.',
      }),
    });
    assert.equal(createInv.status, 201);
    const { investor } = await createInv.json();

    const matchRun = await fetch(`${baseUrl}/investors/match/run`, {
      method: 'POST',
      headers: headersA,
      body: JSON.stringify({ startupId: startup.id }),
    }).then((r) => r.json());
    assert.ok(matchRun.matches.length >= 1);
    const matchedTarget = matchRun.matches.find((m) => m.investor_id === investor.id);
    assert.ok(matchedTarget);
    assert.ok(matchedTarget.match_score >= 80);

    const approveMatch = await fetch(`${baseUrl}/investors/matches/${matchedTarget.id}/approve`, {
      method: 'POST',
      headers: headersA,
      body: JSON.stringify({ queueOutreachDraft: true }),
    });
    assert.equal(approveMatch.status, 200);
    const approveData = await approveMatch.json();
    assert.ok(approveData.deal.id);
    assert.equal(approveData.approval.status, 'pending');

    // 6. CRM Pipeline update + Activity creation
    const patchDeal = await fetch(`${baseUrl}/crm/deals/${approveData.deal.id}`, {
      method: 'PATCH',
      headers: headersA,
      body: JSON.stringify({ stage: 'meeting' }),
    });
    assert.equal(patchDeal.status, 200);

    const addActivity = await fetch(`${baseUrl}/crm/deals/${approveData.deal.id}/activities`, {
      method: 'POST',
      headers: headersA,
      body: JSON.stringify({ activityType: 'follow_up', title: 'Send KPI sheet' }),
    });
    assert.equal(addActivity.status, 201);

    // 7. Pitch Pilot Analysis
    const pitchRes = await fetch(`${baseUrl}/pitch/analyze`, {
      method: 'POST',
      headers: headersA,
      body: JSON.stringify({
        startupId: startup.id,
        pitchText: 'Problem: fragmented workflows. TAM: $18B market. MRR: $30K SaaS model raising $2M Seed.',
      }),
    });
    assert.equal(pitchRes.status, 201);
    const pitchData = await pitchRes.json();
    assert.ok(pitchData.analysis.readiness_score >= 70);

    // 8. DataRoom AI Upload + Q&A + Cleanup
    const sampleFilePath = path.resolve(process.cwd(), 'server', 'uploads', `test-sample-${ts}.txt`);
    fs.writeFileSync(sampleFilePath, 'Gross margin is 84% with projected Year 2 ARR of $2.4M.');
    const fd = new FormData();
    fd.append('startupId', String(startup.id));
    fd.append('category', 'Financials');
    fd.append('file', new Blob([fs.readFileSync(sampleFilePath)], { type: 'text/plain' }), 'financial-summary.txt');

    const uploadRes = await fetch(`${baseUrl}/dataroom/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${dataA.token}` },
      body: fd,
    });
    assert.equal(uploadRes.status, 201);
    const { document: uploadedDoc } = await uploadRes.json();
    fs.unlinkSync(sampleFilePath);

    const qaRes = await fetch(`${baseUrl}/dataroom/qa`, {
      method: 'POST',
      headers: headersA,
      body: JSON.stringify({ startupId: startup.id, question: 'What is our gross margin and Year 2 ARR?' }),
    }).then((r) => r.json());
    assert.ok(qaRes.answer.includes('84%') || qaRes.references.length > 0);

    await fetch(`${baseUrl}/dataroom/${uploadedDoc.id}`, { method: 'DELETE', headers: headersA });

    // 9. Copilot + Simulation Lab + Graph + Autonomous Factory Approval Gate
    const copilotRes = await fetch(`${baseUrl}/copilot/query`, {
      method: 'POST',
      headers: headersA,
      body: JSON.stringify({ startupId: startup.id, message: 'Analyze my round valuation and dilution' }),
    });
    assert.equal(copilotRes.status, 200);

    const simRes = await fetch(`${baseUrl}/simulations`, {
      method: 'POST',
      headers: headersA,
      body: JSON.stringify({
        startupId: startup.id,
        name: 'Base Seed Case',
        raiseAmount: 2000000,
        preMoneyValuation: 12000000,
        optionPoolPct: 10,
      }),
    });
    assert.equal(simRes.status, 201);

    const graphRes = await fetch(`${baseUrl}/graph?startupId=${startup.id}`, { headers: headersA }).then((r) => r.json());
    assert.ok(graphRes.nodes.length > 0);

    const decisionRes = await fetch(`${baseUrl}/agents/approvals/${approveData.approval.id}/decision`, {
      method: 'POST',
      headers: headersA,
      body: JSON.stringify({ decision: 'approve' }),
    });
    assert.equal(decisionRes.status, 200);
    const decided = await decisionRes.json();
    assert.equal(decided.approval.status, 'executed');

    const overview = await fetch(`${baseUrl}/agents/overview?startupId=${startup.id}`, { headers: headersA }).then((r) => r.json());
    assert.ok(overview.auditLogs.length >= 2);

    // Clean up created investor
    await fetch(`${baseUrl}/investors/${investor.id}`, { method: 'DELETE', headers: headersA });
  } finally {
    // Cleanup temporary test users (cascades startup, deals, matches, approvals, logs)
    await pool.query('DELETE FROM users WHERE email IN ($1, $2)', [emailA, emailB]);
  }
});
