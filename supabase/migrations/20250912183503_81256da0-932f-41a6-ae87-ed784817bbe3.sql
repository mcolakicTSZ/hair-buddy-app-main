-- Delete all existing appointments
DELETE FROM public.appointments;

-- Fix RLS policies for appointments table
DROP POLICY IF EXISTS "Anyone can create appointments" ON public.appointments;
DROP POLICY IF EXISTS "Appointments can be viewed by authenticated users" ON public.appointments;
DROP POLICY IF EXISTS "Appointments can be updated by authenticated users" ON public.appointments;
DROP POLICY IF EXISTS "Appointments can be deleted by authenticated users" ON public.appointments;

-- Create new RLS policies for appointments
-- Allow anyone to create appointments (for public booking)
CREATE POLICY "Enable insert for everyone" 
ON public.appointments 
FOR INSERT 
TO anon, authenticated
WITH CHECK (true);

-- Allow anyone to view appointments (needed for availability checking)
CREATE POLICY "Enable read access for everyone" 
ON public.appointments 
FOR SELECT 
TO anon, authenticated
USING (true);

-- Allow authenticated users to update appointments
CREATE POLICY "Enable update for authenticated users" 
ON public.appointments 
FOR UPDATE 
TO authenticated
USING (true)
WITH CHECK (true);

-- Allow authenticated users to delete appointments
CREATE POLICY "Enable delete for authenticated users" 
ON public.appointments 
FOR DELETE 
TO authenticated
USING (true);