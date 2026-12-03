-- Fundora Initial Relational Schema (PostgreSQL)

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(30) NOT NULL DEFAULT 'founder' CHECK (role IN ('founder', 'investor', 'admin')),
  avatar_initials VARCHAR(8) NOT NULL DEFAULT 'FU',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS startups (
  id SERIAL PRIMARY KEY,
  owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(160) NOT NULL,
  tagline VARCHAR(255) NOT NULL DEFAULT '',
  industry VARCHAR(100) NOT NULL,
  stage VARCHAR(60) NOT NULL DEFAULT 'Seed',
  geography VARCHAR(120) NOT NULL DEFAULT 'United States',
  target_raise BIGINT NOT NULL DEFAULT 1500000 CHECK (target_raise >= 0),
  committed_amount BIGINT NOT NULL DEFAULT 0 CHECK (committed_amount >= 0),
  pre_money_valuation BIGINT NOT NULL DEFAULT 10000000 CHECK (pre_money_valuation >= 0),
  business_model VARCHAR(120) NOT NULL DEFAULT 'B2B SaaS',
  traction_summary TEXT NOT NULL DEFAULT '',
  pitch_summary TEXT NOT NULL DEFAULT '',
  website VARCHAR(255) NOT NULL DEFAULT '',
  is_public_marketplace BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_startups_owner_id ON startups(owner_id);
CREATE INDEX IF NOT EXISTS idx_startups_industry_stage ON startups(industry, stage);

CREATE TABLE IF NOT EXISTS startup_team_members (
  id SERIAL PRIMARY KEY,
  startup_id INTEGER NOT NULL REFERENCES startups(id) ON DELETE CASCADE,
  name VARCHAR(120) NOT NULL,
  role VARCHAR(120) NOT NULL,
  bio TEXT NOT NULL DEFAULT '',
  linkedin_url VARCHAR(255) NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_startup_team_startup_id ON startup_team_members(startup_id);

CREATE TABLE IF NOT EXISTS investors (
  id SERIAL PRIMARY KEY,
  owner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  name VARCHAR(150) NOT NULL,
  firm VARCHAR(160) NOT NULL,
  investor_type VARCHAR(80) NOT NULL DEFAULT 'Venture Capital',
  industries TEXT[] NOT NULL DEFAULT '{}',
  stages TEXT[] NOT NULL DEFAULT '{}',
  geography VARCHAR(120) NOT NULL DEFAULT 'United States',
  min_check BIGINT NOT NULL DEFAULT 250000 CHECK (min_check >= 0),
  max_check BIGINT NOT NULL DEFAULT 2000000 CHECK (max_check >= min_check),
  thesis TEXT NOT NULL DEFAULT '',
  portfolio_companies TEXT[] NOT NULL DEFAULT '{}',
  email VARCHAR(255) NOT NULL DEFAULT '',
  verified BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_investors_geography ON investors(geography);
CREATE INDEX IF NOT EXISTS idx_investors_firm ON investors(firm);

CREATE TABLE IF NOT EXISTS investor_matches (
  id SERIAL PRIMARY KEY,
  startup_id INTEGER NOT NULL REFERENCES startups(id) ON DELETE CASCADE,
  investor_id INTEGER NOT NULL REFERENCES investors(id) ON DELETE CASCADE,
  match_score INTEGER NOT NULL CHECK (match_score BETWEEN 0 AND 100),
  score_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  explanation TEXT NOT NULL,
  status VARCHAR(40) NOT NULL DEFAULT 'suggested' CHECK (status IN ('suggested', 'approved', 'dismissed', 'in_crm')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(startup_id, investor_id)
);

CREATE INDEX IF NOT EXISTS idx_investor_matches_startup ON investor_matches(startup_id, match_score DESC);

CREATE TABLE IF NOT EXISTS crm_deals (
  id SERIAL PRIMARY KEY,
  startup_id INTEGER NOT NULL REFERENCES startups(id) ON DELETE CASCADE,
  investor_id INTEGER NOT NULL REFERENCES investors(id) ON DELETE CASCADE,
  stage VARCHAR(40) NOT NULL DEFAULT 'discovery' CHECK (stage IN ('discovery', 'outreach', 'meeting', 'diligence', 'term_sheet', 'closed', 'passed')),
  target_amount BIGINT NOT NULL DEFAULT 0 CHECK (target_amount >= 0),
  match_score INTEGER CHECK (match_score IS NULL OR (match_score BETWEEN 0 AND 100)),
  priority VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  next_follow_up_at TIMESTAMPTZ DEFAULT NULL,
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(startup_id, investor_id)
);

CREATE INDEX IF NOT EXISTS idx_crm_deals_startup_stage ON crm_deals(startup_id, stage);

CREATE TABLE IF NOT EXISTS crm_activities (
  id SERIAL PRIMARY KEY,
  deal_id INTEGER NOT NULL REFERENCES crm_deals(id) ON DELETE CASCADE,
  startup_id INTEGER NOT NULL REFERENCES startups(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  activity_type VARCHAR(40) NOT NULL CHECK (activity_type IN ('note', 'meeting', 'outreach', 'follow_up', 'stage_change', 'ai_draft')),
  title VARCHAR(200) NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  due_date TIMESTAMPTZ DEFAULT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crm_activities_deal_id ON crm_activities(deal_id);
CREATE INDEX IF NOT EXISTS idx_crm_activities_startup_id ON crm_activities(startup_id);

CREATE TABLE IF NOT EXISTS pitch_analyses (
  id SERIAL PRIMARY KEY,
  startup_id INTEGER NOT NULL REFERENCES startups(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  storage_path TEXT NOT NULL DEFAULT '',
  raw_excerpt TEXT NOT NULL DEFAULT '',
  readiness_score INTEGER NOT NULL CHECK (readiness_score BETWEEN 0 AND 100),
  category_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
  strengths JSONB NOT NULL DEFAULT '[]'::jsonb,
  weaknesses JSONB NOT NULL DEFAULT '[]'::jsonb,
  missing_info JSONB NOT NULL DEFAULT '[]'::jsonb,
  suggestions JSONB NOT NULL DEFAULT '[]'::jsonb,
  generated_pitch TEXT NOT NULL DEFAULT '',
  ai_provider VARCHAR(60) NOT NULL DEFAULT 'local-harness-engine',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pitch_analyses_startup_id ON pitch_analyses(startup_id);

CREATE TABLE IF NOT EXISTS dataroom_documents (
  id SERIAL PRIMARY KEY,
  startup_id INTEGER NOT NULL REFERENCES startups(id) ON DELETE CASCADE,
  uploaded_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(60) NOT NULL DEFAULT 'Pitch Deck',
  file_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(120) NOT NULL,
  file_size INTEGER NOT NULL DEFAULT 0,
  storage_path TEXT NOT NULL,
  access_level VARCHAR(40) NOT NULL DEFAULT 'Gated / NDA',
  extracted_text TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_dataroom_startup_id ON dataroom_documents(startup_id);

CREATE TABLE IF NOT EXISTS copilot_conversations (
  id SERIAL PRIMARY KEY,
  startup_id INTEGER REFERENCES startups(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL DEFAULT 'Fundraising Session',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS copilot_messages (
  id SERIAL PRIMARY KEY,
  conversation_id INTEGER NOT NULL REFERENCES copilot_conversations(id) ON DELETE CASCADE,
  sender VARCHAR(20) NOT NULL CHECK (sender IN ('user', 'assistant')),
  content TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_copilot_messages_conv ON copilot_messages(conversation_id);

CREATE TABLE IF NOT EXISTS marketplace_connections (
  id SERIAL PRIMARY KEY,
  requester_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  startup_id INTEGER REFERENCES startups(id) ON DELETE CASCADE,
  investor_id INTEGER REFERENCES investors(id) ON DELETE CASCADE,
  direction VARCHAR(40) NOT NULL DEFAULT 'startup_to_investor' CHECK (direction IN ('startup_to_investor', 'investor_to_startup')),
  message TEXT NOT NULL DEFAULT '',
  status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_marketplace_connections_startup ON marketplace_connections(startup_id);

CREATE TABLE IF NOT EXISTS simulation_scenarios (
  id SERIAL PRIMARY KEY,
  startup_id INTEGER NOT NULL REFERENCES startups(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(160) NOT NULL,
  raise_amount BIGINT NOT NULL CHECK (raise_amount >= 0),
  pre_money_valuation BIGINT NOT NULL CHECK (pre_money_valuation > 0),
  option_pool_pct NUMERIC(5,2) NOT NULL DEFAULT 10.00,
  liquidation_preference VARCHAR(40) NOT NULL DEFAULT '1x Non-Participating',
  results JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agent_definitions (
  id SERIAL PRIMARY KEY,
  startup_id INTEGER NOT NULL REFERENCES startups(id) ON DELETE CASCADE,
  name VARCHAR(120) NOT NULL,
  agent_type VARCHAR(60) NOT NULL,
  role_description TEXT NOT NULL DEFAULT '',
  allowed_tools TEXT[] NOT NULL DEFAULT '{}',
  status VARCHAR(30) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(startup_id, agent_type)
);

CREATE TABLE IF NOT EXISTS agent_tasks (
  id SERIAL PRIMARY KEY,
  startup_id INTEGER NOT NULL REFERENCES startups(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  agent_type VARCHAR(60) NOT NULL,
  title VARCHAR(200) NOT NULL,
  input_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status VARCHAR(40) NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'awaiting_approval', 'completed', 'failed')),
  result_summary TEXT NOT NULL DEFAULT '',
  error_message TEXT NOT NULL DEFAULT '',
  ai_provider VARCHAR(60) NOT NULL DEFAULT 'local-harness-engine',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ DEFAULT NULL
);

CREATE INDEX IF NOT EXISTS idx_agent_tasks_startup_id ON agent_tasks(startup_id, created_at DESC);

CREATE TABLE IF NOT EXISTS approval_requests (
  id SERIAL PRIMARY KEY,
  startup_id INTEGER NOT NULL REFERENCES startups(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  investor_id INTEGER REFERENCES investors(id) ON DELETE SET NULL,
  deal_id INTEGER REFERENCES crm_deals(id) ON DELETE SET NULL,
  task_id INTEGER REFERENCES agent_tasks(id) ON DELETE SET NULL,
  action_type VARCHAR(40) NOT NULL CHECK (action_type IN ('outreach_email', 'dataroom_share', 'crm_add')),
  subject VARCHAR(255) NOT NULL DEFAULT '',
  draft_content TEXT NOT NULL,
  rationale TEXT NOT NULL DEFAULT '',
  status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'executed')),
  reviewed_at TIMESTAMPTZ DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_approval_requests_startup_status ON approval_requests(startup_id, status);

CREATE TABLE IF NOT EXISTS agent_audit_logs (
  id SERIAL PRIMARY KEY,
  startup_id INTEGER REFERENCES startups(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  agent_name VARCHAR(100) NOT NULL,
  tool_name VARCHAR(100) NOT NULL,
  action VARCHAR(120) NOT NULL,
  provider VARCHAR(60) NOT NULL DEFAULT 'local-harness-engine',
  input_summary TEXT NOT NULL DEFAULT '',
  output_summary TEXT NOT NULL DEFAULT '',
  status VARCHAR(30) NOT NULL DEFAULT 'success' CHECK (status IN ('success', 'blocked', 'failed', 'awaiting_approval')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_agent_audit_logs_startup ON agent_audit_logs(startup_id, created_at DESC);
