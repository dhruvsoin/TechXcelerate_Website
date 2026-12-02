-- TechXcelerate Registration Backend — Atomic Registration RPC (Phase 2)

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
  p_members JSONB DEFAULT '[]'::jsonb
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
    lead_name,
    lead_email,
    lead_email_normalized,
    lead_phone,
    team_size,
    payment_mode,
    idempotency_key
  )
  VALUES (
    v_reg_code,
    p_event_id,
    NULLIF(TRIM(COALESCE(p_team_name, '')), ''),
    p_college_name,
    p_college_normalized,
    p_enforce_college_limit,
    p_lead_name,
    p_lead_email,
    p_lead_email_normalized,
    p_lead_phone,
    p_team_size,
    p_payment_mode,
    p_idempotency_key
  )
  RETURNING id INTO v_reg_id;

  IF v_member_count > 0 THEN
    INSERT INTO team_members (registration_id, full_name, email, phone)
    SELECT
      v_reg_id,
      m->>'fullName',
      m->>'email',
      m->>'phone'
    FROM jsonb_array_elements(p_members) AS m;
  END IF;

  RETURN QUERY SELECT v_reg_id, v_reg_code, false;

EXCEPTION
  WHEN unique_violation THEN
    GET STACKED DIAGNOSTICS v_constraint = CONSTRAINT_NAME;

    IF v_constraint = 'uq_registrations_event_college' THEN
      RAISE EXCEPTION 'DUPLICATE_COLLEGE' USING ERRCODE = 'P0001';
    ELSIF v_constraint = 'uq_registrations_event_lead_email' THEN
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
