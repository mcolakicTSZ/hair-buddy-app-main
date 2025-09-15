-- Create services table
CREATE TABLE public.services (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  duration INTEGER NOT NULL, -- in minutes
  price NUMERIC(10, 2) NOT NULL,
  category TEXT,
  popular BOOLEAN DEFAULT false,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create stylists table  
CREATE TABLE public.stylists (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  title TEXT,
  avatar_url TEXT,
  rating NUMERIC(2, 1),
  specialties TEXT[],
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create appointments table
CREATE TABLE public.appointments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_name TEXT NOT NULL,
  client_email TEXT NOT NULL,
  client_phone TEXT NOT NULL,
  service_id UUID REFERENCES public.services(id) NOT NULL,
  stylist_id UUID REFERENCES public.stylists(id),
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  duration INTEGER NOT NULL, -- in minutes
  price NUMERIC(10, 2) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled', 'no-show')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create availability table for stylists
CREATE TABLE public.stylist_availability (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  stylist_id UUID REFERENCES public.stylists(id) NOT NULL,
  day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6), -- 0 = Sunday, 6 = Saturday
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(stylist_id, day_of_week)
);

-- Create blocked time slots table
CREATE TABLE public.blocked_slots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  stylist_id UUID REFERENCES public.stylists(id),
  block_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stylists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stylist_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_slots ENABLE ROW LEVEL SECURITY;

-- Create policies for services (public read)
CREATE POLICY "Services are viewable by everyone" 
ON public.services 
FOR SELECT 
USING (active = true);

CREATE POLICY "Services can be managed by authenticated users" 
ON public.services 
FOR ALL 
USING (auth.role() = 'authenticated');

-- Create policies for stylists (public read)
CREATE POLICY "Stylists are viewable by everyone" 
ON public.stylists 
FOR SELECT 
USING (active = true);

CREATE POLICY "Stylists can be managed by authenticated users" 
ON public.stylists 
FOR ALL 
USING (auth.role() = 'authenticated');

-- Create policies for appointments (public insert, authenticated manage)
CREATE POLICY "Anyone can create appointments" 
ON public.appointments 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Appointments can be viewed by authenticated users" 
ON public.appointments 
FOR SELECT 
USING (auth.role() = 'authenticated');

CREATE POLICY "Appointments can be updated by authenticated users" 
ON public.appointments 
FOR UPDATE 
USING (auth.role() = 'authenticated');

CREATE POLICY "Appointments can be deleted by authenticated users" 
ON public.appointments 
FOR DELETE 
USING (auth.role() = 'authenticated');

-- Create policies for stylist availability (public read, authenticated manage)
CREATE POLICY "Stylist availability is viewable by everyone" 
ON public.stylist_availability 
FOR SELECT 
USING (true);

CREATE POLICY "Stylist availability can be managed by authenticated users" 
ON public.stylist_availability 
FOR ALL 
USING (auth.role() = 'authenticated');

-- Create policies for blocked slots (public read, authenticated manage)
CREATE POLICY "Blocked slots are viewable by everyone" 
ON public.blocked_slots 
FOR SELECT 
USING (true);

CREATE POLICY "Blocked slots can be managed by authenticated users" 
ON public.blocked_slots 
FOR ALL 
USING (auth.role() = 'authenticated');

-- Create trigger for updating timestamps
CREATE TRIGGER update_services_updated_at
BEFORE UPDATE ON public.services
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_stylists_updated_at
BEFORE UPDATE ON public.stylists
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_appointments_updated_at
BEFORE UPDATE ON public.appointments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_stylist_availability_updated_at
BEFORE UPDATE ON public.stylist_availability
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_blocked_slots_updated_at
BEFORE UPDATE ON public.blocked_slots
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample data
INSERT INTO public.services (name, description, duration, price, category, popular) VALUES
('Šišanje', 'Klasično muško ili žensko šišanje', 30, 15, 'Šišanje', true),
('Šišanje + Pranje', 'Šišanje s pranjem i sušenjem kose', 45, 20, 'Šišanje', true),
('Bojenje kose', 'Profesionalno bojenje kose', 90, 50, 'Bojenje', true),
('Pramenovi', 'Pramenovi s folijom', 120, 70, 'Bojenje', false),
('Balayage', 'Moderna tehnika bojenja', 150, 120, 'Bojenje', true),
('Feniranje', 'Profesionalno feniranje', 30, 25, 'Styling', false),
('Svečana frizura', 'Frizura za posebne prilike', 60, 60, 'Styling', false),
('Keratinski tretman', 'Tretman za ravnanje kose', 180, 150, 'Tretmani', false),
('Botoks za kosu', 'Regeneracijski tretman', 90, 80, 'Tretmani', false),
('Šišanje brade', 'Oblikovanje i šišanje brade', 20, 10, 'Muško', false);

INSERT INTO public.stylists (name, title, rating, specialties) VALUES
('Ana Marić', 'Master stilist', 4.9, ARRAY['Bojenje', 'Balayage', 'Svečane frizure']),
('Marko Petrović', 'Senior stilist', 4.8, ARRAY['Muško šišanje', 'Brada', 'Fade']),
('Ivana Kovač', 'Stilist', 4.7, ARRAY['Šišanje', 'Feniranje', 'Tretmani']),
('Petra Novak', 'Junior stilist', 4.6, ARRAY['Šišanje', 'Pramenovi', 'Feniranje']);

-- Insert default availability (Monday to Saturday, 8:00 - 20:00)
INSERT INTO public.stylist_availability (stylist_id, day_of_week, start_time, end_time)
SELECT 
  s.id,
  d.day,
  '08:00'::TIME,
  '20:00'::TIME
FROM public.stylists s
CROSS JOIN generate_series(1, 6) AS d(day); -- 1 = Monday, 6 = Saturday