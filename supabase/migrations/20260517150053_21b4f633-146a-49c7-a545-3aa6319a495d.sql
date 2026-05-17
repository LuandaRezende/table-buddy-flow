-- Free up the name "table_status" (currently an enum used by tables.status)
ALTER TYPE public.table_status RENAME TO table_status_legacy;

-- New enum for the new table
CREATE TYPE public.table_availability_status AS ENUM ('available', 'occupied', 'reserved', 'maintenance');

CREATE TABLE public.table_status (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  capacity INTEGER NOT NULL DEFAULT 4,
  current_customer TEXT,
  occupied_at TIMESTAMP WITH TIME ZONE,
  restaurant_id UUID NOT NULL,
  status public.table_availability_status NOT NULL DEFAULT 'available',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.table_status ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view table_status"
ON public.table_status FOR SELECT USING (true);

CREATE POLICY "Staff can insert table_status"
ON public.table_status FOR INSERT
WITH CHECK (public.has_restaurant_access(restaurant_id));

CREATE POLICY "Staff can update table_status"
ON public.table_status FOR UPDATE
USING (public.has_restaurant_access(restaurant_id));

CREATE POLICY "Staff can delete table_status"
ON public.table_status FOR DELETE
USING (public.has_restaurant_access(restaurant_id));

CREATE TRIGGER update_table_status_updated_at
BEFORE UPDATE ON public.table_status
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_table_status_restaurant_id ON public.table_status(restaurant_id);
