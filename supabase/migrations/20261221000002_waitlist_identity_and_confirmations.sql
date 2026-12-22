-- Add globally stable customer identifiers while keeping duplicate prevention
-- scoped to each restaurant. Legacy/manual rows keep NULL identity values.
ALTER TABLE public.waitlist
  ADD COLUMN IF NOT EXISTS google_sub TEXT,
  ADD COLUMN IF NOT EXISTS phone_e164 TEXT,
  ADD COLUMN IF NOT EXISTS phone_verified_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS confirmation_token_hash TEXT,
  ADD COLUMN IF NOT EXISTS confirmation_requested_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS confirmation_expires_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS confirmation_confirmed_at TIMESTAMPTZ;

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

-- The restaurant is part of each key, so a customer can wait at multiple
-- restaurants simultaneously while still having only one active entry in each.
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
