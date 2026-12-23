CREATE TABLE IF NOT EXISTS public.waitlist_otp_rate_limits (
  scope TEXT NOT NULL CHECK (scope IN ('user', 'phone', 'ip')),
  key_hash TEXT NOT NULL,
  window_started_at TIMESTAMPTZ NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (scope, key_hash)
);
ALTER TABLE public.waitlist_otp_rate_limits ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.consume_waitlist_otp_rate_limit(
  _user_id UUID,
  _phone TEXT,
  _ip_hash TEXT,
  _operation TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _scope TEXT;
  _key TEXT;
  _attempts INTEGER;
  _limit INTEGER;
  _allowed BOOLEAN := TRUE;
BEGIN
  IF _operation NOT IN ('send', 'verify') THEN RETURN FALSE; END IF;
  DELETE FROM public.waitlist_otp_rate_limits
  WHERE window_started_at < now() - interval '1 day';

  FOR _scope, _key, _limit IN
    SELECT * FROM (VALUES
      ('user', _user_id::TEXT, CASE WHEN _operation = 'send' THEN 3 ELSE 10 END),
      ('phone', _phone, CASE WHEN _operation = 'send' THEN 3 ELSE 5 END),
      ('ip', _ip_hash, CASE WHEN _operation = 'send' THEN 10 ELSE 30 END)
    ) AS limits(scope, key_hash, max_attempts)
  LOOP
    INSERT INTO public.waitlist_otp_rate_limits(scope, key_hash, window_started_at, attempts)
    VALUES (_scope, encode(extensions.digest(convert_to(_key, 'UTF8'), 'sha256'), 'hex'), now(), 1)
    ON CONFLICT (scope, key_hash) DO UPDATE
    SET attempts = CASE
          WHEN public.waitlist_otp_rate_limits.window_started_at < now() - interval '15 minutes' THEN 1
          ELSE public.waitlist_otp_rate_limits.attempts + 1
        END,
        window_started_at = CASE
          WHEN public.waitlist_otp_rate_limits.window_started_at < now() - interval '15 minutes' THEN now()
          ELSE public.waitlist_otp_rate_limits.window_started_at
        END
    RETURNING attempts INTO _attempts;
    IF _attempts > _limit THEN _allowed := FALSE; END IF;
  END LOOP;

  RETURN _allowed;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_waitlist_otp_rate_limit(UUID, TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_waitlist_otp_rate_limit(UUID, TEXT, TEXT, TEXT) TO service_role;
