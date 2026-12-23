ALTER TABLE public.waitlist
  ADD COLUMN IF NOT EXISTS google_sub TEXT,
  ADD COLUMN IF NOT EXISTS phone_e164 TEXT,
  ADD COLUMN IF NOT EXISTS phone_verified_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS confirmation_token_hash TEXT,
  ADD COLUMN IF NOT EXISTS confirmation_requested_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS confirmation_expires_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS confirmation_confirmed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS customer_email TEXT;

ALTER TABLE public.waitlist
  DROP CONSTRAINT IF EXISTS waitlist_status_check;

UPDATE public.waitlist
SET status = 'attended'
WHERE status = 'seated';

ALTER TABLE public.waitlist
  ADD CONSTRAINT waitlist_status_check
  CHECK (status IN (
    'waiting',
    'confirmation_pending',
    'attended',
    'cancelled',
    'confirmation_expired',
    'completed'
  ));

ALTER TABLE public.waitlist
  DROP CONSTRAINT IF EXISTS party_size_range;

ALTER TABLE public.waitlist
  ADD CONSTRAINT party_size_range
  CHECK (party_size >= 1 AND party_size <= 20) NOT VALID;

CREATE UNIQUE INDEX IF NOT EXISTS waitlist_one_active_google_identity_per_restaurant
  ON public.waitlist (restaurant_id, google_sub)
  WHERE google_sub IS NOT NULL
    AND status IN ('waiting', 'confirmation_pending', 'attended');

CREATE UNIQUE INDEX IF NOT EXISTS waitlist_one_active_phone_per_restaurant
  ON public.waitlist (restaurant_id, phone_e164)
  WHERE phone_e164 IS NOT NULL
    AND phone_verified_at IS NOT NULL
    AND status IN ('waiting', 'confirmation_pending', 'attended');

ALTER TABLE public.tables
  ADD COLUMN IF NOT EXISTS reserved_for_waitlist_id UUID
    REFERENCES public.waitlist(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS reserved_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS reservation_expires_at TIMESTAMPTZ;

CREATE UNIQUE INDEX IF NOT EXISTS tables_one_reservation_per_waitlist_entry
  ON public.tables (reserved_for_waitlist_id)
  WHERE reserved_for_waitlist_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.customer_phone_verifications (
  user_id UUID NOT NULL,
  phone_e164 TEXT NOT NULL,
  verified_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id),
  CONSTRAINT customer_phone_verifications_e164 CHECK (phone_e164 ~ '^[+][1-9][0-9]{7,14}$')
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.customer_phone_verifications TO service_role;

ALTER TABLE public.customer_phone_verifications ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.self_add_to_waitlist(
  _restaurant_id UUID,
  _customer_name TEXT,
  _party_size INTEGER,
  _access_token UUID
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'auth'
AS $$
DECLARE
  _entry_id UUID;
  _google_sub TEXT;
  _google_name TEXT;
  _phone TEXT;
  _phone_verified_at TIMESTAMPTZ;
  _email TEXT;
  _email_verified_at TIMESTAMPTZ;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Google authentication is required';
  END IF;

  SELECT i.provider_id, COALESCE(i.identity_data->>'name', i.identity_data->>'full_name')
  INTO _google_sub, _google_name
  FROM auth.identities AS i
  WHERE i.user_id = auth.uid() AND i.provider = 'google'
  LIMIT 1;

  IF _google_sub IS NULL THEN
    RAISE EXCEPTION 'Google authentication is required';
  END IF;

  SELECT p.phone_e164, p.verified_at, u.email, u.email_confirmed_at
  INTO _phone, _phone_verified_at, _email, _email_verified_at
  FROM auth.users AS u
  JOIN LATERAL (
    SELECT v.phone_e164, v.verified_at
    FROM public.customer_phone_verifications AS v
    WHERE v.user_id = u.id
    ORDER BY v.verified_at DESC
    LIMIT 1
  ) AS p ON TRUE
  WHERE u.id = auth.uid();

  IF _email IS NULL OR _email_verified_at IS NULL THEN
    RAISE EXCEPTION 'A verified Google email is required';
  END IF;
  IF _phone IS NULL OR _phone_verified_at IS NULL THEN
    RAISE EXCEPTION 'A verified phone number is required';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.restaurants
    WHERE id = _restaurant_id AND self_service_waitlist = TRUE
  ) THEN
    RAISE EXCEPTION 'Self-service waitlist is not enabled for this restaurant';
  END IF;
  IF _party_size < 1 OR _party_size > 20 THEN
    RAISE EXCEPTION 'Party size must be between 1 and 20';
  END IF;
  IF _access_token IS NULL THEN
    RAISE EXCEPTION 'Access token is required';
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.waitlist w
    WHERE w.restaurant_id = _restaurant_id
      AND w.status IN ('waiting', 'confirmation_pending', 'attended')
      AND (w.google_sub = _google_sub OR (w.phone_e164 = _phone AND w.phone_verified_at IS NOT NULL))
  ) THEN
    RAISE EXCEPTION 'You already have an active entry at this restaurant';
  END IF;

  INSERT INTO public.waitlist (
    restaurant_id, customer_name, customer_email, party_size, access_token,
    google_sub, phone_e164, phone_verified_at, status
  ) VALUES (
    _restaurant_id,
    COALESCE(NULLIF(trim(_google_name), ''), NULLIF(trim(_customer_name), ''), 'Cliente'),
    _email,
    _party_size,
    _access_token,
    _google_sub,
    _phone,
    _phone_verified_at,
    'waiting'
  )
  RETURNING id INTO _entry_id;

  RETURN _entry_id;
EXCEPTION
  WHEN unique_violation THEN
    RAISE EXCEPTION 'You already have an active entry at this restaurant';
END;
$$;

REVOKE ALL ON FUNCTION public.self_add_to_waitlist(UUID, TEXT, INTEGER, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.self_add_to_waitlist(UUID, TEXT, INTEGER, UUID) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_my_verified_waitlist_phone()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'auth'
AS $$
  SELECT phone_e164
  FROM public.customer_phone_verifications
  WHERE user_id = auth.uid()
$$;

REVOKE ALL ON FUNCTION public.get_my_verified_waitlist_phone() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_verified_waitlist_phone() TO authenticated;

CREATE OR REPLACE FUNCTION public.self_remove_my_waitlist(_entry_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'auth'
AS $$
DECLARE
  _google_sub TEXT;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN FALSE;
  END IF;

  SELECT i.provider_id INTO _google_sub
  FROM auth.identities AS i
  WHERE i.user_id = auth.uid() AND i.provider = 'google'
  LIMIT 1;

  IF _google_sub IS NULL THEN
    RETURN FALSE;
  END IF;

  DELETE FROM public.waitlist AS w
  WHERE w.id = _entry_id
    AND w.google_sub = _google_sub
    AND w.status IN ('waiting', 'confirmation_pending');

  RETURN FOUND;
END;
$$;

REVOKE ALL ON FUNCTION public.self_remove_my_waitlist(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.self_remove_my_waitlist(UUID) TO authenticated;

NOTIFY pgrst, 'reload schema';