-- Enforce the new capacity limit for new and updated table records.
-- NOT VALID leaves existing rows untouched while still checking future writes.
ALTER TABLE public.tables
  DROP CONSTRAINT IF EXISTS capacity_range;

ALTER TABLE public.tables
  ADD CONSTRAINT capacity_range
  CHECK (capacity >= 1 AND capacity <= 20) NOT VALID;
