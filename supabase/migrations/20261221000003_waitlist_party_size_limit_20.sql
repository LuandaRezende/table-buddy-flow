-- Existing entries over 20 are preserved; every new or updated row is capped.
ALTER TABLE public.waitlist
  DROP CONSTRAINT IF EXISTS party_size_range;

ALTER TABLE public.waitlist
  ADD CONSTRAINT party_size_range
  CHECK (party_size >= 1 AND party_size <= 20) NOT VALID;
