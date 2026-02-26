
-- Drop the restrictive RLS policies that can't work for anonymous users
DROP POLICY IF EXISTS "Public can self-add to waitlist" ON public.waitlist;
DROP POLICY IF EXISTS "Public can self-remove from waitlist" ON public.waitlist;

-- Create RPC for self-adding to waitlist (SECURITY DEFINER bypasses RLS)
CREATE OR REPLACE FUNCTION public.self_add_to_waitlist(
  _restaurant_id uuid,
  _customer_name text,
  _party_size integer,
  _access_token uuid
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _entry_id uuid;
  _trimmed_name text;
BEGIN
  -- Validate restaurant has self-service enabled
  IF NOT EXISTS (
    SELECT 1 FROM public.restaurants
    WHERE id = _restaurant_id AND self_service_waitlist = true
  ) THEN
    RAISE EXCEPTION 'Self-service waitlist is not enabled for this restaurant';
  END IF;

  -- Validate inputs
  _trimmed_name := trim(_customer_name);
  IF _trimmed_name = '' OR length(_trimmed_name) > 100 THEN
    RAISE EXCEPTION 'Customer name must be between 1 and 100 characters';
  END IF;

  IF _party_size < 1 OR _party_size > 50 THEN
    RAISE EXCEPTION 'Party size must be between 1 and 50';
  END IF;

  IF _access_token IS NULL THEN
    RAISE EXCEPTION 'Access token is required';
  END IF;

  -- Insert into waitlist
  INSERT INTO public.waitlist (restaurant_id, customer_name, party_size, access_token, status)
  VALUES (_restaurant_id, _trimmed_name, _party_size, _access_token, 'waiting')
  RETURNING id INTO _entry_id;

  RETURN _entry_id;
END;
$$;
