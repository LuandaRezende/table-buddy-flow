CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

CREATE OR REPLACE FUNCTION public.reserve_next_waitlist_entry(
  _restaurant_id UUID,
  _table_id UUID,
  _timeout_minutes INTEGER DEFAULT 5
)
RETURNS TABLE (
  entry_id UUID,
  confirmation_token TEXT,
  customer_name TEXT,
  customer_email TEXT,
  party_size INTEGER,
  restaurant_name TEXT,
  table_name TEXT,
  expires_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $$
DECLARE
  _table_capacity INTEGER;
  _table_name TEXT;
  _entry RECORD;
  _token TEXT;
  _expires_at TIMESTAMPTZ;
  _restaurant_name TEXT;
BEGIN
  SELECT t.capacity, t.name
  INTO _table_capacity, _table_name
  FROM public.tables AS t
  WHERE t.id = _table_id AND t.restaurant_id = _restaurant_id AND t.status = 'free'
  FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;

  SELECT w.id, w.customer_name, w.customer_email, w.party_size
  INTO _entry
  FROM public.waitlist AS w
  WHERE w.restaurant_id = _restaurant_id
    AND w.status = 'waiting'
    AND w.party_size <= _table_capacity
    AND w.google_sub IS NOT NULL
    AND w.phone_verified_at IS NOT NULL
    AND w.customer_email IS NOT NULL
  ORDER BY w.created_at ASC
  LIMIT 1
  FOR UPDATE SKIP LOCKED;
  IF NOT FOUND THEN RETURN; END IF;

  _token := encode(extensions.gen_random_bytes(32), 'hex');
  _expires_at := now() + make_interval(mins => GREATEST(1, LEAST(_timeout_minutes, 60)));
  SELECT r.name INTO _restaurant_name FROM public.restaurants AS r WHERE r.id = _restaurant_id;

  UPDATE public.waitlist AS w
  SET status = 'confirmation_pending',
      table_id = _table_id,
      confirmation_token_hash = encode(extensions.digest(convert_to(_token, 'UTF8'), 'sha256'), 'hex'),
      confirmation_requested_at = now(),
      confirmation_expires_at = _expires_at
  WHERE w.id = _entry.id;

  UPDATE public.tables AS t
  SET status = 'reserved',
      current_customer = _entry.customer_name,
      reserved_for_waitlist_id = _entry.id,
      reserved_at = now(),
      reservation_expires_at = _expires_at,
      updated_at = now()
  WHERE t.id = _table_id;

  RETURN QUERY SELECT _entry.id, _token, _entry.customer_name, _entry.customer_email,
    _entry.party_size, _restaurant_name, _table_name, _expires_at;
END;
$$;

CREATE OR REPLACE FUNCTION public.confirm_waitlist_presence(_token TEXT)
RETURNS TABLE (entry_id UUID, restaurant_id UUID, table_id UUID, customer_name TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $$
DECLARE
  _entry public.waitlist%ROWTYPE;
  _table public.tables%ROWTYPE;
BEGIN
  SELECT w.* INTO _entry
  FROM public.waitlist AS w
  WHERE w.confirmation_token_hash = encode(extensions.digest(convert_to(_token, 'UTF8'), 'sha256'), 'hex')
    AND w.status = 'confirmation_pending'
  FOR UPDATE;
  IF NOT FOUND OR _entry.confirmation_expires_at <= now() THEN RETURN; END IF;

  SELECT t.* INTO _table
  FROM public.tables AS t
  WHERE t.id = _entry.table_id
    AND t.reserved_for_waitlist_id = _entry.id
    AND t.status = 'reserved'
    AND t.reservation_expires_at > now()
  FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;

  UPDATE public.waitlist
  SET status = 'attended', confirmation_confirmed_at = now(), confirmation_token_hash = NULL
  WHERE id = _entry.id;
  UPDATE public.tables
  SET status = 'occupied', occupied_at = now(), reserved_for_waitlist_id = NULL,
      reserved_at = NULL, reservation_expires_at = NULL, updated_at = now()
  WHERE id = _table.id;

  RETURN QUERY SELECT _entry.id, _entry.restaurant_id, _table.id, _entry.customer_name;
END;
$$;

CREATE OR REPLACE FUNCTION public.expire_waitlist_confirmation(_entry_id UUID)
RETURNS TABLE (restaurant_id UUID, table_id UUID, customer_email TEXT, customer_name TEXT, restaurant_name TEXT, table_name TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _entry public.waitlist%ROWTYPE;
  _restaurant_name TEXT;
  _table_name TEXT;
BEGIN
  SELECT w.* INTO _entry
  FROM public.waitlist AS w
  WHERE w.id = _entry_id
    AND w.status = 'confirmation_pending'
    AND w.confirmation_expires_at <= now()
  FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;

  SELECT r.name, t.name INTO _restaurant_name, _table_name
  FROM public.restaurants AS r
  LEFT JOIN public.tables AS t ON t.id = _entry.table_id
  WHERE r.id = _entry.restaurant_id;

  UPDATE public.waitlist
  SET status = 'confirmation_expired', confirmation_token_hash = NULL
  WHERE id = _entry.id;
  UPDATE public.tables
  SET status = 'free', current_customer = NULL, occupied_at = NULL,
      reserved_for_waitlist_id = NULL, reserved_at = NULL,
      reservation_expires_at = NULL, updated_at = now()
  WHERE id = _entry.table_id AND reserved_for_waitlist_id = _entry.id;

  RETURN QUERY SELECT _entry.restaurant_id, _entry.table_id, _entry.customer_email,
    _entry.customer_name, _restaurant_name, _table_name;
END;
$$;

REVOKE ALL ON FUNCTION public.reserve_next_waitlist_entry(UUID, UUID, INTEGER) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.confirm_waitlist_presence(TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.expire_waitlist_confirmation(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_next_waitlist_entry(UUID, UUID, INTEGER) TO service_role;
GRANT EXECUTE ON FUNCTION public.confirm_waitlist_presence(TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.expire_waitlist_confirmation(UUID) TO service_role;
