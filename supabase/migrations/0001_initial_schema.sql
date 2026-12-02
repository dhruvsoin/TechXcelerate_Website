-- TechXcelerate Registration Backend — Initial Schema (Phase 1)
-- Security model: RLS enabled on every table with ZERO public policies.
-- All reads/writes go through Next.js API routes using SUPABASE_SERVICE_ROLE_KEY.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Global settings (payment_mode, registrations_open)
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO settings (key, value)
VALUES
  ('payment_mode', 'none'),
  ('registrations_open', 'true')
ON CONFLICT (key) DO NOTHING;

-- 2. Per-event atomic sequence counters for TXC-<CODE>-001 IDs
CREATE TABLE IF NOT EXISTS event_counters (
  event_id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  last_seq INT NOT NULL DEFAULT 0 CHECK (last_seq >= 0)
);

INSERT INTO event_counters (event_id, code, last_seq)
VALUES
  ('hackathon', 'HACK', 0),
  ('promptathon', 'PRMP', 0),
  ('dataforge', 'DATA', 0),
  ('ctf', 'CTFX', 0),
  ('it-manager', 'ITMG', 0),
  ('valorant', 'VALO', 0),
  ('anime-design', 'ANIM', 0),
  ('tech-quiz', 'QUIZ', 0),
  ('architecture-pitch', 'ARCH', 0),
  ('genesis-chain-quest', 'GENQ', 0)
ON CONFLICT (event_id) DO NOTHING;

-- 3. Registrations
CREATE TABLE IF NOT EXISTS registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_code TEXT NOT NULL UNIQUE,
  event_id TEXT NOT NULL REFERENCES event_counters(event_id),
  team_name TEXT,
  college_name TEXT NOT NULL,
  college_normalized TEXT NOT NULL,
  enforce_college_limit BOOLEAN NOT NULL DEFAULT true,
  lead_name TEXT NOT NULL,
  lead_email TEXT NOT NULL,
  lead_email_normalized TEXT NOT NULL,
  lead_phone TEXT NOT NULL,
  team_size INT NOT NULL CHECK (team_size >= 1 AND team_size <= 10),
  payment_mode TEXT NOT NULL DEFAULT 'none',
  idempotency_key UUID NOT NULL UNIQUE,
  sheets_synced BOOLEAN NOT NULL DEFAULT false,
  sheets_sync_error TEXT,
  sheets_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enforce one team per college per event ONLY when enforce_college_limit is true
-- (allows unlimited solo entries per college for IT Manager while enforcing 1/college elsewhere).
CREATE UNIQUE INDEX IF NOT EXISTS uq_registrations_event_college
  ON registrations (event_id, college_normalized)
  WHERE enforce_college_limit = true;

-- Enforce no duplicate lead email per event
CREATE UNIQUE INDEX IF NOT EXISTS uq_registrations_event_lead_email
  ON registrations (event_id, lead_email_normalized);

CREATE INDEX IF NOT EXISTS idx_registrations_sheets_unsynced
  ON registrations (sheets_synced, created_at)
  WHERE sheets_synced = false;

-- 4. Team members (additional teammates excluding lead)
CREATE TABLE IF NOT EXISTS team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id UUID NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_team_members_registration_id
  ON team_members (registration_id);

-- 5. Accommodation requests
CREATE TABLE IF NOT EXISTS accommodation_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_code TEXT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  college_name TEXT NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('male', 'female', 'other')),
  check_in_date DATE NOT NULL,
  check_out_date DATE NOT NULL,
  people_count INT NOT NULL CHECK (people_count >= 1 AND people_count <= 10),
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (check_out_date >= check_in_date)
);

-- 6. General queries / contact form
CREATE TABLE IF NOT EXISTS queries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  category TEXT NOT NULL CHECK (category IN ('general', 'registration', 'events', 'accommodation', 'sponsorship', 'other')),
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. Admins stub
-- TODO: Coordinate final schema with the admin-dashboard owner (auth.users FK, roles, etc.)
CREATE TABLE IF NOT EXISTS admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Enable Row-Level Security on all tables with zero public policies
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_counters ENABLE ROW LEVEL SECURITY;
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE accommodation_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE queries ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

-- 9. Atomic Registration ID generator (returns e.g. TXC-HACK-001)
CREATE OR REPLACE FUNCTION generate_registration_id(p_event_id TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_code TEXT;
  v_seq INT;
BEGIN
  UPDATE event_counters
  SET last_seq = last_seq + 1
  WHERE event_id = p_event_id
  RETURNING code, last_seq INTO v_code, v_seq;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Unknown event_id: %', p_event_id USING ERRCODE = 'P0001';
  END IF;

  RETURN 'TXC-' || v_code || '-' || LPAD(v_seq::TEXT, 3, '0');
END;
$$;
