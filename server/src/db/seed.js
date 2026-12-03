import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool, withTransaction } from '../config/db.js';
import { runMigrations } from './migrate.js';

const __filename = fileURLToPath(import.meta.url);

/**
 * Development seed data — strictly separated from production application logic.
 * Populates an example founder, investor user, curated investors, startup profile,
 * team members, initial CRM deals, and default agent definitions.
 */
export const seedDevelopmentData = async () => {
  await runMigrations();

  const existingUsers = await pool.query('SELECT COUNT(*)::int AS count FROM users');
  if (existingUsers.rows[0].count > 0) {
    console.log('[DB Seed] Existing records detected — skipping dev seed.');
    return { seeded: false };
  }

  await withTransaction(async (client) => {
    const founderHash = await bcrypt.hash('Founder@2026!', 10);
    const investorHash = await bcrypt.hash('Investor@2026!', 10);

    const founderRes = await client.query(
      `INSERT INTO users (name, email, password_hash, role, avatar_initials)
       VALUES ($1, $2, $3, 'founder', 'AM') RETURNING id`,
      ['Alexandre Mercer', 'founder@fundora.ai', founderHash]
    );
    const founderId = founderRes.rows[0].id;

    const investorUserRes = await client.query(
      `INSERT INTO users (name, email, password_hash, role, avatar_initials)
       VALUES ($1, $2, $3, 'investor', 'ER') RETURNING id`,
      ['Elena Rostova', 'investor@fundora.ai', investorHash]
    );
    const investorUserId = investorUserRes.rows[0].id;

    // Seed Startup Profile for Founder
    const startupRes = await client.query(
      `INSERT INTO startups (
        owner_id, name, tagline, industry, stage, geography,
        target_raise, committed_amount, pre_money_valuation,
        business_model, traction_summary, pitch_summary, website, is_public_marketplace
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,TRUE) RETURNING id`,
      [
        founderId,
        'Nexus Cognitive AI',
        'Autonomous enterprise workflow & capital intelligence infrastructure',
        'AI & SaaS',
        'Seed',
        'United States',
        2500000,
        950000,
        14000000,
        'B2B SaaS ($2,500/mo ACV)',
        '$42K MRR (+28% MoM), 18 active design partners, 94% net retention',
        'Nexus Cognitive automates multi-step institutional workflows with verifiable human-in-the-loop audit trails.',
        'https://nexuscognitive.example.ai',
      ]
    );
    const startupId = startupRes.rows[0].id;

    // Second public marketplace startup
    await client.query(
      `INSERT INTO startups (
        owner_id, name, tagline, industry, stage, geography,
        target_raise, committed_amount, pre_money_valuation,
        business_model, traction_summary, pitch_summary, website, is_public_marketplace
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,TRUE)`,
      [
        founderId,
        'Veritas Ledger Systems',
        'Real-time treasury reconciliation for cross-border fintechs',
        'Fintech',
        'Series A',
        'Europe',
        6000000,
        2400000,
        28000000,
        'Usage + Platform Subscription',
        '$1.8M ARR, 42 institutional clients across London and Frankfurt',
        'Eliminating multi-day settlement lag via programmable treasury pipelines.',
        'https://veritasledger.example.io',
      ]
    );

    // Seed Team Members
    await client.query(
      `INSERT INTO startup_team_members (startup_id, name, role, bio)
       VALUES
         ($1, 'Alexandre Mercer', 'Co-Founder & CEO', 'Former ML Systems Lead; 8 years in distributed enterprise software.'),
         ($1, 'Nadia Lin', 'Co-Founder & CTO', 'Ex-Staff Infrastructure Engineer; architected low-latency inference pipelines.')`,
      [startupId]
    );

    // Seed Curated Venture Investors (Seed, Series A, Series B)
    const investorsData = [
      {
        owner_id: investorUserId,
        name: 'Elena Rostova',
        firm: 'Horizon Capital',
        investor_type: 'Venture Capital',
        industries: ['AI & SaaS', 'Developer Tools', 'Enterprise AI'],
        stages: ['Seed', 'Series A'],
        geography: 'United States',
        min_check: 1000000,
        max_check: 3500000,
        thesis: 'Backing technical founders building autonomous workflow AI, verifiable agents, and B2B developer infrastructure.',
        portfolio: ['Cognition', 'LangGraph', 'Pinecone'],
        email: 'elena@horizoncapital.example.vc',
      },
      {
        owner_id: null,
        name: 'Marcus Vance',
        firm: 'Apex Frontier Fund',
        investor_type: 'Venture Capital',
        industries: ['Fintech', 'AI & SaaS', 'Infrastructure'],
        stages: ['Seed', 'Series A'],
        geography: 'United States',
        min_check: 1500000,
        max_check: 4000000,
        thesis: 'Investing in high-velocity fintech infrastructure, automated capital markets, and AI-native enterprise SaaS.',
        portfolio: ['Mercury', 'Ramp', 'Modern Treasury'],
        email: 'mvance@apexfrontier.example.vc',
      },
      {
        owner_id: null,
        name: 'Claire Dupont',
        firm: 'BlueVenture Partners',
        investor_type: 'Venture Capital',
        industries: ['AI & SaaS', 'ClimateTech', 'DeepTech'],
        stages: ['Seed', 'Series A'],
        geography: 'Europe',
        min_check: 750000,
        max_check: 2500000,
        thesis: 'Partnering early with European and North American B2B software founders scaling enterprise AI deployment.',
        portfolio: ['Weights & Biases', 'Cohere', 'Mistral Ecosystem'],
        email: 'claire@blueventure.example.eu',
      },
      {
        owner_id: null,
        name: 'Arjun Mehta',
        firm: 'Foundry Alpha',
        investor_type: 'Micro VC',
        industries: ['DeepTech', 'AI & SaaS', 'Developer Tools'],
        stages: ['Seed'],
        geography: 'United States',
        min_check: 500000,
        max_check: 2000000,
        thesis: 'First institutional check for agent harnesses, distributed compute, and applied LLM tooling.',
        portfolio: ['Modal', 'Anyscale', 'Together AI'],
        email: 'arjun@foundryalpha.example.vc',
      },
      {
        owner_id: null,
        name: 'David Chen',
        firm: 'Catalyst Growth Ventures',
        investor_type: 'Growth Equity',
        industries: ['AI & SaaS', 'Fintech', 'Healthcare AI'],
        stages: ['Series A', 'Series B'],
        geography: 'Global',
        min_check: 3000000,
        max_check: 12000000,
        thesis: 'Leading Series A/B rounds for category-defining AI SaaS companies demonstrating strong net dollar retention.',
        portfolio: ['Scale AI', 'Harvey', 'Abridge'],
        email: 'dchen@catalystgrowth.example.vc',
      },
      {
        owner_id: null,
        name: 'Sophia Al-Mansoor',
        firm: 'Meridian Scout Syndicate',
        investor_type: 'Angel Syndicate',
        industries: ['Fintech', 'AI & SaaS', 'Marketplace'],
        stages: ['Seed'],
        geography: 'MENA & Europe',
        min_check: 250000,
        max_check: 1000000,
        thesis: 'Operator-led angel syndicate helping high-growth SaaS and fintech teams unlock strategic enterprise pilots.',
        portfolio: ['Tabby', 'Checkout Partners', 'Linear'],
        email: 'sophia@meridianscout.example.io',
      },
    ];

    const investorIds = [];
    for (const inv of investorsData) {
      const res = await client.query(
        `INSERT INTO investors (
          owner_id, name, firm, investor_type, industries, stages,
          geography, min_check, max_check, thesis, portfolio_companies, email, verified
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,TRUE) RETURNING id`,
        [
          inv.owner_id,
          inv.name,
          inv.firm,
          inv.investor_type,
          inv.industries,
          inv.stages,
          inv.geography,
          inv.min_check,
          inv.max_check,
          inv.thesis,
          inv.portfolio,
          inv.email,
        ]
      );
      investorIds.push(res.rows[0].id);
    }

    // Seed initial CRM deals for Nexus Cognitive AI
    const deal1 = await client.query(
      `INSERT INTO crm_deals (startup_id, investor_id, stage, target_amount, match_score, priority, next_follow_up_at, notes)
       VALUES ($1, $2, 'outreach', 1500000, 96, 'high', NOW() + INTERVAL '2 days', 'Strong thesis overlap on verifiable AI agent harnesses.')
       RETURNING id`,
      [startupId, investorIds[0]]
    );

    await client.query(
      `INSERT INTO crm_deals (startup_id, investor_id, stage, target_amount, match_score, priority, next_follow_up_at, notes)
       VALUES ($1, $2, 'meeting', 1000000, 91, 'high', NOW() + INTERVAL '4 days', 'Intro call scheduled to discuss enterprise ARR traction.')`,
      [startupId, investorIds[1]]
    );

    await client.query(
      `INSERT INTO crm_deals (startup_id, investor_id, stage, target_amount, match_score, priority, notes)
       VALUES ($1, $2, 'discovery', 750000, 87, 'medium', 'Shortlisted for European expansion round allocation.')`,
      [startupId, investorIds[2]]
    );

    // Seed initial CRM activity
    await client.query(
      `INSERT INTO crm_activities (deal_id, startup_id, user_id, activity_type, title, details, due_date, completed)
       VALUES ($1, $2, $3, 'follow_up', 'Send updated Q4 retention cohort chart', 'Elena requested enterprise retention breakdown prior to partner sync.', NOW() + INTERVAL '2 days', FALSE)`,
      [deal1.rows[0].id, startupId, founderId]
    );

    // Seed default agent definitions for startup
    const agents = [
      ['Investor Research Agent', 'research', 'Analyzes venture portfolios, investment theses, and check-size alignment.', ['search_investors_tool']],
      ['Investor Match Agent', 'matching', 'Scores compatibility across industry, stage, geography, and check range with clear reasoning.', ['search_investors_tool', 'score_compatibility_tool']],
      ['Outreach Preparation Agent', 'outreach', 'Drafts personalized outreach messages placed into the Founder Approval Queue.', ['draft_outreach_tool']],
      ['DataRoom & Pitch Agent', 'diligence', 'Evaluates pitch materials and answers diligence queries from approved DataRoom documents.', ['query_dataroom_tool']],
    ];

    for (const [name, type, roleDesc, tools] of agents) {
      await client.query(
        `INSERT INTO agent_definitions (startup_id, name, agent_type, role_description, allowed_tools, status)
         VALUES ($1, $2, $3, $4, $5, 'active')`,
        [startupId, name, type, roleDesc, tools]
      );
    }

    // Seed an initial pending approval request so Founder Approval workflow is immediately demonstrable
    await client.query(
      `INSERT INTO approval_requests (startup_id, user_id, investor_id, deal_id, action_type, subject, draft_content, rationale, status)
       VALUES ($1, $2, $3, $4, 'outreach_email', $5, $6, $7, 'pending')`,
      [
        startupId,
        founderId,
        investorIds[0],
        deal1.rows[0].id,
        'Nexus Cognitive AI ($2.5M Seed) — Verifiable Enterprise Agent Infrastructure',
        'Hi Elena,\n\nI noticed Horizon Capital’s thesis around verifiable workflow AI and your investments in Cognition and LangGraph.\n\nAt Nexus Cognitive AI, we’ve reached $42K MRR (+28% MoM) helping enterprise teams run autonomous workflows with human-in-the-loop audit guarantees.\n\nWould love to share our 12-slide Seed overview ahead of your next partner sync.\n\nBest,\nAlexandre Mercer',
        '96% match across AI & SaaS industry, Seed stage, US geography, and $1.0M–$3.5M check size.',
      ]
    );
  });

  console.log('[DB Seed] Development database seeded successfully.');
  return { seeded: true };
};

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  seedDevelopmentData()
    .then(() => pool.end())
    .catch((err) => {
      console.error('[DB Seed Error]', err);
      process.exit(1);
    });
}
