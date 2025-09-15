-- Create function to check if a time slot is available
CREATE OR REPLACE FUNCTION public.is_time_slot_available(
  p_date date,
  p_time time,
  p_stylist_id uuid DEFAULT NULL
)
RETURNS boolean AS $$
DECLARE
  v_count integer;
BEGIN
  -- Check if there's already an appointment at this date and time
  -- If stylist_id is provided, check for that specific stylist
  -- If not, check if ANY appointment exists at that time
  SELECT COUNT(*)
  INTO v_count
  FROM public.appointments
  WHERE appointment_date = p_date
    AND appointment_time = p_time
    AND (p_stylist_id IS NULL OR stylist_id = p_stylist_id)
    AND status != 'cancelled';
  
  RETURN v_count = 0;
END;
$$ LANGUAGE plpgsql STABLE SET search_path = public;

-- Create unique constraint to prevent double bookings
-- This ensures no two appointments can have the same date, time, and stylist
ALTER TABLE public.appointments 
ADD CONSTRAINT unique_appointment_slot 
UNIQUE (appointment_date, appointment_time, stylist_id);

-- If stylist_id can be null, we also need to handle that case
-- Create a partial unique index for when stylist_id is NULL
CREATE UNIQUE INDEX unique_appointment_slot_no_stylist 
ON public.appointments (appointment_date, appointment_time) 
WHERE stylist_id IS NULL;