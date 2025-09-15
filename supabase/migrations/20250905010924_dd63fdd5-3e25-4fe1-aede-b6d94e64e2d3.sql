-- Clear all existing appointments
DELETE FROM public.appointments;

-- Ensure all services and stylists are active
UPDATE public.services SET active = true;
UPDATE public.stylists SET active = true;

-- Clear any blocked slots
DELETE FROM public.blocked_slots;