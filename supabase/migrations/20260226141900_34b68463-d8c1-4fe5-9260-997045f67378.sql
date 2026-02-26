
-- Add self_service_waitlist flag to restaurants
ALTER TABLE public.restaurants ADD COLUMN self_service_waitlist boolean NOT NULL DEFAULT false;

-- Add access_token to waitlist for client-side validation
ALTER TABLE public.waitlist ADD COLUMN access_token uuid DEFAULT NULL;

-- Create index on access_token for fast lookups
CREATE INDEX idx_waitlist_access_token ON public.waitlist(access_token) WHERE access_token IS NOT NULL;

-- RLS policy: allow anonymous insert when restaurant has self_service enabled
CREATE POLICY "Public can self-add to waitlist"
ON public.waitlist
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.restaurants r
    WHERE r.id = restaurant_id
    AND r.self_service_waitlist = true
  )
  AND access_token IS NOT NULL
  AND status = 'waiting'
);

-- RLS policy: allow anonymous delete using access_token
CREATE POLICY "Public can self-remove from waitlist"
ON public.waitlist
FOR DELETE
USING (
  access_token IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM public.restaurants r
    WHERE r.id = restaurant_id
    AND r.self_service_waitlist = true
  )
);

-- RPC to validate token and delete own entry
CREATE OR REPLACE FUNCTION public.self_remove_from_waitlist(_entry_id uuid, _access_token uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  DELETE FROM public.waitlist
  WHERE id = _entry_id
  AND access_token = _access_token
  AND status = 'waiting'
  RETURNING true;
$$;

-- RPC to check if restaurant has self-service enabled
CREATE OR REPLACE FUNCTION public.is_self_service_enabled(_restaurant_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT COALESCE(self_service_waitlist, false)
  FROM public.restaurants
  WHERE id = _restaurant_id;
$$;

-- Allow staff to update restaurant settings
CREATE POLICY "Staff can update restaurant"
ON public.restaurants
FOR UPDATE
USING (has_restaurant_access(id))
WITH CHECK (has_restaurant_access(id));
