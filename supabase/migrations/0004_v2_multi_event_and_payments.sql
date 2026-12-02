-- TechXcelerate Registration Backend — v2 Multi-Event, Categories, Fees & Screenshots
-- Run this in Supabase SQL Editor after 0001, 0002, and 0003.

-- 1. Allow unlimited teams per college per event (drop the old 1-per-college constraint)
DROP INDEX IF EXISTS uq_registrations_event_college;

-- 2. Add new participant, academic, fee, and payment-proof columns
ALTER TABLE registrations
  ADD COLUMN IF NOT EXISTS participant_category TEXT NOT NULL DEFAULT 'national'
    CHECK (participant_category IN ('national', 'international')),
  ADD COLUMN IF NOT EXISTS country TEXT NOT NULL DEFAULT 'India',
  ADD COLUMN IF NOT EXISTS lead_register_number TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS lead_course TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS lead_semester_section TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS lead_riot_id TEXT,
  ADD COLUMN IF NOT EXISTS fee_amount_inr INT NOT NULL DEFAULT 0 CHECK (fee_amount_inr >= 0),
  ADD COLUMN IF NOT EXISTS payment_split TEXT NOT NULL DEFAULT 'free'
    CHECK (payment_split IN ('free', 'combined', 'per_member')),
  ADD COLUMN IF NOT EXISTS transaction_id TEXT,
  ADD COLUMN IF NOT EXISTS payment_screenshot_path TEXT,
  ADD COLUMN IF NOT EXISTS rule_acknowledged BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE team_members
  ADD COLUMN IF NOT EXISTS register_number TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS course TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS riot_id TEXT,
  ADD COLUMN IF NOT EXISTS transaction_id TEXT,
  ADD COLUMN IF NOT EXISTS payment_screenshot_path TEXT;

-- 3. Private storage bucket for payment screenshots (accessed via server service-role only)
INSERT INTO storage.buckets (id, name, public)
VALUES ('payment-screenshots', 'payment-screenshots', false)
ON CONFLICT (id) DO NOTHING;

-- 4. Update register_team RPC to store v2 fields and omit duplicate-college rejection
CREATE OR REPLACE FUNCTION register_team(
  p_event_id TEXT,
  p_team_name TEXT,
  p_college_name TEXT,
  p_college_normalized TEXT,
  p_enforce_college_limit BOOLEAN,
  p_lead_name TEXT,
  p_lead_email TEXT,
  p_lead_email_normalized TEXT,
  p_lead_phone TEXT,
  p_team_size INT,
  p_min_team_size INT,
  p_max_team_size INT,
  p_payment_mode TEXT,
  p_idempotency_key UUID,
  p_members JSONB DEFAULT '[]'::jsonb,
  p_participant_category TEXT DEFAULT 'national',
  p_country TEXT DEFAULT 'India',
  p_lead_register_number TEXT DEFAULT '',
  p_lead_course TEXT DEFAULT '',
  p_lead_semester_section TEXT DEFAULT '',
  p_lead_riot_id TEXT DEFAULT NULL,
  p_fee_amount_inr INT DEFAULT 0,
  p_payment_split TEXT DEFAULT 'free',
  p_transaction_id TEXT DEFAULT NULL,
  p_payment_screenshot_path TEXT DEFAULT NULL,
  p_rule_acknowledged BOOLEAN DEFAULT true
)
RETURNS TABLE (
  registration_id UUID,
  registration_code TEXT,
  already_existed BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_existing_id UUID;
  v_existing_code TEXT;
  v_reg_id UUID;
  v_reg_code TEXT;
  v_member_count INT;
  v_constraint TEXT;
BEGIN
  -- 1. Idempotency check
  SELECT r.id, r.registration_code
  INTO v_existing_id, v_existing_code
  FROM registrations r
  WHERE r.idempotency_key = p_idempotency_key;

  IF FOUND THEN
    RETURN QUERY SELECT v_existing_id, v_existing_code, true;
    RETURN;
  END IF;

  -- 2. Enforce team size bounds passed from config/events.ts
  v_member_count := jsonb_array_length(COALESCE(p_members, '[]'::jsonb));
  IF (v_member_count + 1) <> p_team_size THEN
    RAISE EXCEPTION 'TEAM_SIZE_MISMATCH' USING ERRCODE = 'P0001';
  END IF;

  IF p_team_size < p_min_team_size OR p_team_size > p_max_team_size THEN
    RAISE EXCEPTION 'TEAM_SIZE_INVALID' USING ERRCODE = 'P0001';
  END IF;

  -- 3. Generate atomic registration ID (TXC-<CODE>-001)
  v_reg_code := generate_registration_id(p_event_id);

  -- 4. Insert registration + team members in one transaction
  INSERT INTO registrations (
    registration_code,
    event_id,
    team_name,
    college_name,
    college_normalized,
    enforce_college_limit,
    participant_category,
    country,
    lead_name,
    lead_register_number,
    lead_course,
    lead_semester_section,
    lead_email,
    lead_email_normalized,
    lead_phone,
    lead_riot_id,
    team_size,
    payment_mode,
    fee_amount_inr,
    payment_split,
    transaction_id,
    payment_screenshot_path,
    rule_acknowledged,
    idempotency_key
  )
  VALUES (
    v_reg_code,
    p_event_id,
    NULLIF(TRIM(COALESCE(p_team_name, '')), ''),
    p_college_name,
    p_college_normalized,
    false,
    p_participant_category,
    p_country,
    p_lead_name,
    p_lead_register_number,
    p_lead_course,
    p_lead_semester_section,
    p_lead_email,
    p_lead_email_normalized,
    p_lead_phone,
    NULLIF(TRIM(COALESCE(p_lead_riot_id, '')), ''),
    p_team_size,
    p_payment_mode,
    p_fee_amount_inr,
    p_payment_split,
    NULLIF(TRIM(COALESCE(p_transaction_id, '')), ''),
    NULLIF(TRIM(COALESCE(p_payment_screenshot_path, '')), ''),
    p_rule_acknowledged,
    p_idempotency_key
  )
  RETURNING id INTO v_reg_id;

  IF v_member_count > 0 THEN
    INSERT INTO team_members (
      registration_id,
      full_name,
      register_number,
      course,
      email,
      phone,
      riot_id,
      transaction_id,
      payment_screenshot_path
    )
    SELECT
      v_reg_id,
      m->>'fullName',
      COALESCE(m->>'registerNumber', ''),
      COALESCE(m->>'course', ''),
      m->>'email',
      m->>'phone',
      NULLIF(TRIM(COALESCE(m->>'riotId', '')), ''),
      NULLIF(TRIM(COALESCE(m->>'transactionId', '')), ''),
      NULLIF(TRIM(COALESCE(m->>'paymentScreenshotPath', '')), '')
    FROM jsonb_array_elements(p_members) AS m;
  END IF;

  RETURN QUERY SELECT v_reg_id, v_reg_code, false;

EXCEPTION
  WHEN unique_violation THEN
    GET STACKED DIAGNOSTICS v_constraint = CONSTRAINT_NAME;

    IF v_constraint = 'uq_registrations_event_lead_email' THEN
      RAISE EXCEPTION 'DUPLICATE_EMAIL' USING ERRCODE = 'P0001';
    ELSIF v_constraint LIKE '%idempotency_key%' THEN
      SELECT r.id, r.registration_code
      INTO v_existing_id, v_existing_code
      FROM registrations r
      WHERE r.idempotency_key = p_idempotency_key;

      IF FOUND THEN
        RETURN QUERY SELECT v_existing_id, v_existing_code, true;
        RETURN;
      END IF;
    END IF;

    RAISE;
END;
$$;
