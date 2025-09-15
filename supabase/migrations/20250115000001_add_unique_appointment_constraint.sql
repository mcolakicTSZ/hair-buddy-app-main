-- First, remove duplicate appointments (keep only the first one for each slot)
WITH duplicates AS (
  SELECT id, 
         ROW_NUMBER() OVER (
           PARTITION BY appointment_date, appointment_time, stylist_id 
           ORDER BY created_at ASC
         ) as rn
  FROM appointments 
  WHERE status IN ('confirmed', 'pending')
)
DELETE FROM appointments 
WHERE id IN (
  SELECT id FROM duplicates WHERE rn > 1
);

-- Add unique constraint to prevent duplicate appointments
-- This ensures no two appointments can have the same date, time, and stylist
CREATE UNIQUE INDEX IF NOT EXISTS unique_appointment_slot 
ON appointments (appointment_date, appointment_time, stylist_id) 
WHERE status IN ('confirmed', 'pending');

-- Add comment explaining the constraint
COMMENT ON INDEX unique_appointment_slot IS 'Prevents duplicate appointments for the same time slot and stylist';
