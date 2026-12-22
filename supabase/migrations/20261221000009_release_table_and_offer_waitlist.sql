CREATE OR REPLACE FUNCTION public.release_table_and_offer_waitlist(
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
SET search_path TO 'public'
AS $$
DECLARE
  _table public.tables%ROWTYPE;
BEGIN
  SELECT t.* INTO _table
  FROM public.tables AS t
  WHERE t.id = _table_id AND t.restaurant_id = _restaurant_id
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Table not found'; END IF;

  IF _table.status = 'reserved' AND _table.reserved_for_waitlist_id IS NOT NULL THEN
    UPDATE public.waitlist
    SET status = 'cancelled', table_id = NULL, confirmation_token_hash = NULL,
        confirmation_requested_at = NULL, confirmation_expires_at = NULL
    WHERE id = _table.reserved_for_waitlist_id AND status = 'confirmation_pending';
  ELSIF _table.status = 'occupied' THEN
    UPDATE public.waitlist
    SET status = 'completed'
    WHERE table_id = _table_id AND status = 'attended';
  END IF;

  UPDATE public.tables
  SET status = 'free', current_customer = NULL, occupied_at = NULL,
      reserved_for_waitlist_id = NULL, reserved_at = NULL,
      reservation_expires_at = NULL, updated_at = now()
  WHERE id = _table_id;

  RETURN QUERY
  SELECT * FROM public.reserve_next_waitlist_entry(_restaurant_id, _table_id, _timeout_minutes);
END;
$$;

CREATE OR REPLACE FUNCTION public.release_table_without_offer(_restaurant_id UUID, _table_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _table public.tables%ROWTYPE;
BEGIN
  SELECT t.* INTO _table
  FROM public.tables AS t
  WHERE t.id = _table_id AND t.restaurant_id = _restaurant_id
  FOR UPDATE;
  IF NOT FOUND THEN RETURN FALSE; END IF;

  IF _table.status = 'reserved' AND _table.reserved_for_waitlist_id IS NOT NULL THEN
    UPDATE public.waitlist
    SET status = 'cancelled', table_id = NULL, confirmation_token_hash = NULL,
        confirmation_requested_at = NULL, confirmation_expires_at = NULL
    WHERE id = _table.reserved_for_waitlist_id AND status = 'confirmation_pending';
  ELSIF _table.status = 'occupied' THEN
    UPDATE public.waitlist SET status = 'completed'
    WHERE table_id = _table_id AND status = 'attended';
  END IF;

  UPDATE public.tables
  SET status = 'free', current_customer = NULL, occupied_at = NULL,
      reserved_for_waitlist_id = NULL, reserved_at = NULL,
      reservation_expires_at = NULL, updated_at = now()
  WHERE id = _table_id;
  RETURN TRUE;
END;
$$;

REVOKE ALL ON FUNCTION public.release_table_and_offer_waitlist(UUID, UUID, INTEGER) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.release_table_without_offer(UUID, UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.release_table_and_offer_waitlist(UUID, UUID, INTEGER) TO service_role;
GRANT EXECUTE ON FUNCTION public.release_table_without_offer(UUID, UUID) TO service_role;
