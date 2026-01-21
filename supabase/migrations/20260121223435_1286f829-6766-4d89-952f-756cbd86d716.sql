-- Create restaurants table
CREATE TABLE public.restaurants (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create profiles table (extends auth.users)
CREATE TABLE public.profiles (
  id UUID NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create app_role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'staff');

-- Create restaurant_users junction table (membership)
CREATE TABLE public.restaurant_users (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'staff',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(restaurant_id, user_id)
);

-- Create table_status enum
CREATE TYPE public.table_status AS ENUM ('free', 'occupied');

-- Create tables (mesas)
CREATE TABLE public.tables (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  capacity INTEGER NOT NULL DEFAULT 4,
  status table_status NOT NULL DEFAULT 'free',
  current_customer TEXT,
  occupied_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create waitlist table
CREATE TABLE public.waitlist (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  party_size INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'seated', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  seated_at TIMESTAMP WITH TIME ZONE,
  table_id UUID REFERENCES public.tables(id) ON DELETE SET NULL
);

-- Enable RLS on all tables
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurant_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.waitlist ENABLE ROW LEVEL SECURITY;

-- Helper function: Check if user has access to restaurant
CREATE OR REPLACE FUNCTION public.has_restaurant_access(_restaurant_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.restaurant_users
    WHERE user_id = auth.uid()
    AND restaurant_id = _restaurant_id
  )
$$;

-- Helper function: Check if user is admin of restaurant
CREATE OR REPLACE FUNCTION public.is_restaurant_admin(_restaurant_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.restaurant_users
    WHERE user_id = auth.uid()
    AND restaurant_id = _restaurant_id
    AND role = 'admin'
  )
$$;

-- Helper function: Get user's restaurant_id
CREATE OR REPLACE FUNCTION public.get_user_restaurant_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT restaurant_id FROM public.restaurant_users
  WHERE user_id = auth.uid()
  LIMIT 1
$$;

-- RLS Policies for restaurants
CREATE POLICY "Users can view their restaurants"
  ON public.restaurants FOR SELECT
  USING (public.has_restaurant_access(id));

-- RLS Policies for profiles
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid());

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (id = auth.uid());

-- RLS Policies for restaurant_users
CREATE POLICY "Users can view their restaurant members"
  ON public.restaurant_users FOR SELECT
  USING (public.has_restaurant_access(restaurant_id));

CREATE POLICY "Admins can insert restaurant users"
  ON public.restaurant_users FOR INSERT
  WITH CHECK (public.is_restaurant_admin(restaurant_id));

CREATE POLICY "Admins can update restaurant users"
  ON public.restaurant_users FOR UPDATE
  USING (public.is_restaurant_admin(restaurant_id));

CREATE POLICY "Admins can delete restaurant users"
  ON public.restaurant_users FOR DELETE
  USING (public.is_restaurant_admin(restaurant_id));

-- RLS Policies for tables - allow authenticated users with access and anonymous for public view
CREATE POLICY "Staff can view restaurant tables"
  ON public.tables FOR SELECT
  USING (public.has_restaurant_access(restaurant_id));

CREATE POLICY "Public can view tables by slug"
  ON public.tables FOR SELECT TO anon
  USING (true);

CREATE POLICY "Staff can insert tables"
  ON public.tables FOR INSERT
  WITH CHECK (public.has_restaurant_access(restaurant_id));

CREATE POLICY "Staff can update tables"
  ON public.tables FOR UPDATE
  USING (public.has_restaurant_access(restaurant_id));

CREATE POLICY "Staff can delete tables"
  ON public.tables FOR DELETE
  USING (public.has_restaurant_access(restaurant_id));

-- RLS Policies for waitlist
CREATE POLICY "Staff can view restaurant waitlist"
  ON public.waitlist FOR SELECT
  USING (public.has_restaurant_access(restaurant_id));

CREATE POLICY "Staff can insert to waitlist"
  ON public.waitlist FOR INSERT
  WITH CHECK (public.has_restaurant_access(restaurant_id));

CREATE POLICY "Staff can update waitlist"
  ON public.waitlist FOR UPDATE
  USING (public.has_restaurant_access(restaurant_id));

CREATE POLICY "Staff can delete from waitlist"
  ON public.waitlist FOR DELETE
  USING (public.has_restaurant_access(restaurant_id));

-- Trigger to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_restaurants_updated_at
  BEFORE UPDATE ON public.restaurants
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_tables_updated_at
  BEFORE UPDATE ON public.tables
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for tables (for live updates)
ALTER PUBLICATION supabase_realtime ADD TABLE public.tables;
ALTER PUBLICATION supabase_realtime ADD TABLE public.waitlist;