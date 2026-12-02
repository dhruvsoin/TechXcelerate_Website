-- TechXcelerate Registration Backend — International student verification
-- Run this in Supabase SQL Editor after 0001–0004.
--
-- International students register free of charge. To stop anyone from choosing
-- "International" just to skip the fee, every international registration now:
--   * must include an uploaded student ID from their institution, and
--   * starts as 'pending' until an organiser approves or rejects it in the admin dashboard.
-- National registrations do not need this check ('not_required').

-- 1. New columns
ALTER TABLE registrations
  ADD COLUMN IF NOT EXISTS student_id_proof_path TEXT,
  ADD COLUMN IF NOT EXISTS verification_status TEXT NOT NULL DEFAULT 'not_required'
    CHECK (verification_status IN ('not_required', 'pending', 'approved', 'rejected'));

-- International registrations made before this migration had no check: queue them for review.
UPDATE registrations
SET verification_status = 'pending'
WHERE participant_category = 'international'
  AND verification_status = 'not_required';

CREATE INDEX IF NOT EXISTS idx_registrations_verification_status
  ON registrations (verification_status);

-- 2. Private storage bucket for student ID proofs (accessed via server service-role only)
INSERT INTO storage.buckets (id, name, public)
VALUES ('student-id-proofs', 'student-id-proofs', false)
ON CONFLICT (id) DO NOTHING;

-- 3. register_team gains p_student_id_proof_path. Older signatures are dropped first so
--    PostgREST never has two overloads to choose between. 0004 used CREATE OR REPLACE with
--    extra parameters, which left the 0003 version behind as a separate, public function.
DROP FUNCTION IF EXISTS register_team(
  TEXT, TEXT, TEXT, TEXT, BOOLEAN, TEXT, TEXT, TEXT, TEXT, INT, INT, INT, TEXT, UUID, JSONB
);
DROP FUNCTION IF EXISTS register_team(
  TEXT, TEXT, TEXT, TEXT, BOOLEAN, TEXT, TEXT, TEXT, TEXT, INT, INT, INT, TEXT, UUID, JSONB,
  TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, INT, TEXT, TEXT, TEXT, BOOLEAN
);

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
  p_rule_acknowledged BOOLEAN DEFAULT true,
  p_student_id_proof_path TEXT DEFAULT NULL
)
RETURNS TABLE (
  registration_id UUID,
  registration_code TEXT,
  already_existed BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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

  -- 3. International registrations must carry a student ID proof
  IF p_participant_category = 'international'
     AND NULLIF(TRIM(COALESCE(p_student_id_proof_path, '')), '') IS NULL THEN
    RAISE EXCEPTION 'STUDENT_ID_REQUIRED' USING ERRCODE = 'P0001';
  END IF;

  -- 4. Generate atomic registration ID (TXC-<CODE>-001)
  v_reg_code := generate_registration_id(p_event_id);

  -- 5. Insert registration + team members in one transaction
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
    idempotency_key,
    student_id_proof_path,
    verification_status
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
    p_idempotency_key,
    NULLIF(TRIM(COALESCE(p_student_id_proof_path, '')), ''),
    CASE WHEN p_participant_category = 'international' THEN 'pending' ELSE 'not_required' END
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

-- 4. Only the website server (service role) may call these functions. Without this, anyone
--    holding the public anon key could call register_team directly and skip the server checks
--    (fees, eligibility, ID proof). SECURITY DEFINER functions must never be public.
REVOKE EXECUTE ON FUNCTION register_team(
  TEXT, TEXT, TEXT, TEXT, BOOLEAN, TEXT, TEXT, TEXT, TEXT, INT, INT, INT, TEXT, UUID, JSONB,
  TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, INT, TEXT, TEXT, TEXT, BOOLEAN, TEXT
) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION register_team(
  TEXT, TEXT, TEXT, TEXT, BOOLEAN, TEXT, TEXT, TEXT, TEXT, INT, INT, INT, TEXT, UUID, JSONB,
  TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, INT, TEXT, TEXT, TEXT, BOOLEAN, TEXT
) TO service_role;

-- The other server-only helpers get the same treatment: anon could otherwise reset rate
-- limits for any IP or burn registration numbers.
REVOKE EXECUTE ON FUNCTION check_rate_limit(TEXT, TEXT, INT, INT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION check_rate_limit(TEXT, TEXT, INT, INT) TO service_role;
REVOKE EXECUTE ON FUNCTION generate_registration_id(TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION generate_registration_id(TEXT) TO service_role;
