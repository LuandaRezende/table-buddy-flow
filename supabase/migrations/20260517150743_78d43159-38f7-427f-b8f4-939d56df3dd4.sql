ALTER TYPE public.table_status_legacy RENAME TO table_status_enum_legacy;

CREATE TABLE public.table_status_legacy (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  capacity integer NOT NULL DEFAULT 4,
  current_customer text,
  occupied_at timestamptz,
  restaurant_id uuid NOT NULL,
  status public.table_status_enum_legacy NOT NULL DEFAULT 'free',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.table_status_legacy ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view table_status_legacy"
ON public.table_status_legacy FOR SELECT USING (true);

CREATE POLICY "Staff can insert table_status_legacy"
ON public.table_status_legacy FOR INSERT WITH CHECK (has_restaurant_access(restaurant_id));

CREATE POLICY "Staff can update table_status_legacy"
ON public.table_status_legacy FOR UPDATE USING (has_restaurant_access(restaurant_id));

CREATE POLICY "Staff can delete table_status_legacy"
ON public.table_status_legacy FOR DELETE USING (has_restaurant_access(restaurant_id));

CREATE TRIGGER update_table_status_legacy_updated_at
BEFORE UPDATE ON public.table_status_legacy
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_table_status_legacy_restaurant_id ON public.table_status_legacy(restaurant_id);