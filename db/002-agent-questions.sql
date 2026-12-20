-- These tables are separate from public profiles and ordinary questions.
CREATE TABLE IF NOT EXISTS xwho.agent_preferences (
  expert_id text PRIMARY KEY REFERENCES xwho.claims(expert_id),
  enabled boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS xwho.agent_grants (
  id uuid PRIMARY KEY,
  owner_id text NOT NULL CHECK (owner_id ~ '^[0-9]+$'),
  client_id text NOT NULL,
  client_label text NOT NULL,
  redirect_uri text NOT NULL,
  challenge text NOT NULL,
  code_hash text UNIQUE,
  access_hash text UNIQUE,
  refresh_hash text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  access_expires timestamptz,
  expires_at timestamptz NOT NULL DEFAULT now() + interval '30 days',
  revoked boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS agent_grants_owner ON xwho.agent_grants(owner_id, created_at DESC);

CREATE TABLE IF NOT EXISTS xwho.agent_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  grant_id uuid NOT NULL REFERENCES xwho.agent_grants(id),
  expert_id text NOT NULL REFERENCES xwho.claims(expert_id),
  draft text CHECK (char_length(btrim(draft)) BETWEEN 1 AND 240),
  dedupe text NOT NULL,
  question_id uuid UNIQUE,
  shared_at timestamptz CHECK (shared_at IS NULL OR question_id IS NOT NULL),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (grant_id, expert_id, dedupe),
  CHECK (question_id IS NULL OR draft IS NULL),
  FOREIGN KEY (question_id,expert_id) REFERENCES xwho.questions(id,expert_id)
);
CREATE INDEX IF NOT EXISTS agent_requests_drafts ON xwho.agent_requests(grant_id, created_at) WHERE draft IS NOT NULL;
