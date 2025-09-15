-- Wipe all appointments as requested
DELETE FROM public.appointments;

-- Drop previous constraints/indexes if they exist
ALTER TABLE public.appointments DROP CONSTRAINT IF EXISTS unique_appointment_slot;
DROP INDEX IF EXISTS unique_appointment_slot;
DROP INDEX IF EXISTS unique_appointment_slot_no_stylist;
DROP INDEX IF EXISTS unique_appointment_slot_active;
DROP INDEX IF EXISTS unique_appointment_slot_no_stylist_active;

-- Helper: check availability (for future use)
CREATE OR REPLACE FUNCTION public.is_time_slot_available(
  p_date date,
  p_time time,
  p_stylist_id uuid DEFAULT NULL
)
RETURNS boolean AS $$
DECLARE
  v_count integer;
BEGIN
  SELECT COUNT(*) INTO v_count
  FROM public.appointments
  WHERE appointment_date = p_date
    AND appointment_time = p_time
    AND (p_stylist_id IS NULL OR stylist_id = p_stylist_id)
    AND (status IS NULL OR status <> 'cancelled');
  RETURN v_count = 0;
END;
$$ LANGUAGE plpgsql STABLE SET search_path = public;

-- Enforce no overlapping non-cancelled appointments
CREATE UNIQUE INDEX IF NOT EXISTS unique_appointment_slot_active
ON public.appointments (appointment_date, appointment_time, stylist_id)
WHERE (status IS NULL OR status <> 'cancelled');

-- Handle NULL stylist case separately
CREATE UNIQUE INDEX IF NOT EXISTS unique_appointment_slot_no_stylist_active
ON public.appointments (appointment_date, appointment_time)
WHERE stylist_id IS NULL AND (status IS NULL OR status <> 'cancelled');