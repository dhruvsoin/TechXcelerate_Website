-- TechXcelerate Registration Backend — Rate Limiting (Phase 2)

CREATE TABLE IF NOT EXISTS rate_limit_hits (
  id BIGSERIAL PRIMARY KEY,
  ip TEXT NOT NULL,
  endpoint TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_rate_limit_hits_lookup
  ON rate_limit_hits (ip, endpoint, created_at DESC);

ALTER TABLE rate_limit_hits ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION check_rate_limit(
  p_ip TEXT,
  p_endpoint TEXT,
  p_window_seconds INT DEFAULT 60,
  p_max_hits INT DEFAULT 10
)
RETURNS TABLE (allowed BOOLEAN, retry_after INT)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_cutoff TIMESTAMPTZ := now() - make_interval(secs => p_window_seconds);
  v_count INT;
  v_oldest TIMESTAMPTZ;
  v_retry INT;
BEGIN
  -- Prune expired hits for this IP + endpoint
  DELETE FROM rate_limit_hits
  WHERE ip = p_ip
    AND endpoint = p_endpoint
    AND created_at < v_cutoff;

  SELECT COUNT(*), MIN(created_at)
  INTO v_count, v_oldest
  FROM rate_limit_hits
  WHERE ip = p_ip
    AND endpoint = p_endpoint
    AND created_at >= v_cutoff;

  IF v_count >= p_max_hits THEN
    v_retry := GREATEST(1, CEIL(EXTRACT(EPOCH FROM (v_oldest + make_interval(secs => p_window_seconds) - now())))::INT);
    RETURN QUERY SELECT false, v_retry;
    RETURN;
  END IF;

  INSERT INTO rate_limit_hits (ip, endpoint)
  VALUES (p_ip, p_endpoint);

  RETURN QUERY SELECT true, 0;
END;
$$;
