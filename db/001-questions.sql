-- Run once on the dedicated XWho Postgres database, independently of app builds.
CREATE SCHEMA IF NOT EXISTS xwho;
CREATE TABLE IF NOT EXISTS xwho.claims (
  expert_id text PRIMARY KEY CHECK (expert_id ~ '^[0-9]+$'),
  accepting boolean NOT NULL DEFAULT true,
  claimed_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS xwho.questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  asker_id text NOT NULL CHECK (asker_id ~ '^[0-9]+$'),
  asker_handle text NOT NULL CHECK (asker_handle ~ '^[A-Za-z0-9_]{1,15}$'),
  expert_id text NOT NULL REFERENCES xwho.claims(expert_id),
  question_text text NOT NULL CHECK (char_length(btrim(question_text)) BETWEEN 1 AND 240),
  request_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (expert_id <> asker_id),
  UNIQUE (asker_id, request_id),
  UNIQUE (id, expert_id)
);
CREATE INDEX IF NOT EXISTS questions_inbox ON xwho.questions(expert_id, created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS questions_sent ON xwho.questions(asker_id, created_at DESC, id DESC);

CREATE TABLE IF NOT EXISTS xwho.answers (
  question_id uuid PRIMARY KEY,
  expert_id text NOT NULL,
  answer_text text NOT NULL CHECK (char_length(btrim(answer_text)) BETWEEN 1 AND 5000),
  answered_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (question_id, expert_id) REFERENCES xwho.questions(id, expert_id)
);
