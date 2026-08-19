-- Synthetic product analytics for the Katipunero Slot Machine demo.
-- Session-grain facts plus a weekly rollup for PM-style WoW questions.
-- Not wired into the pygame client; seed with analytics/seed.py.

CREATE TABLE IF NOT EXISTS users (
  user_id         BIGSERIAL PRIMARY KEY,
  first_seen_at   TIMESTAMPTZ NOT NULL,
  last_seen_at    TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS game_sessions (
  session_id        BIGSERIAL PRIMARY KEY,
  user_id           BIGINT NOT NULL REFERENCES users (user_id),
  started_at        TIMESTAMPTZ NOT NULL,
  duration_seconds  INTEGER NOT NULL CHECK (duration_seconds > 0),
  spin_count        INTEGER NOT NULL CHECK (spin_count > 0),
  amount_spent      NUMERIC(12, 2) NOT NULL CHECK (amount_spent >= 0),
  amount_won        NUMERIC(12, 2) NOT NULL CHECK (amount_won >= 0)
);

CREATE INDEX IF NOT EXISTS idx_game_sessions_started_at
  ON game_sessions (started_at);

CREATE INDEX IF NOT EXISTS idx_game_sessions_user_started
  ON game_sessions (user_id, started_at);

CREATE TABLE IF NOT EXISTS weekly_metrics (
  week_start             DATE PRIMARY KEY,
  weekly_active_users    INTEGER NOT NULL CHECK (weekly_active_users >= 0),
  session_count          INTEGER NOT NULL CHECK (session_count >= 0),
  avg_session_minutes    NUMERIC(8, 2) NOT NULL CHECK (avg_session_minutes >= 0),
  total_spent            NUMERIC(14, 2) NOT NULL CHECK (total_spent >= 0),
  total_won              NUMERIC(14, 2) NOT NULL CHECK (total_won >= 0),
  net_revenue            NUMERIC(14, 2) NOT NULL,
  win_rate               NUMERIC(6, 4) NOT NULL CHECK (win_rate >= 0)
);

-- Read-only demo role for Grok / MCP (password set outside this file).
-- Run after seeding if the role does not already exist:
--
--   CREATE ROLE demo_reader LOGIN PASSWORD '<demo-password>';
--   GRANT CONNECT ON DATABASE neondb TO demo_reader;
--   GRANT USAGE ON SCHEMA public TO demo_reader;
--   GRANT SELECT ON ALL TABLES IN SCHEMA public TO demo_reader;
--   ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO demo_reader;
