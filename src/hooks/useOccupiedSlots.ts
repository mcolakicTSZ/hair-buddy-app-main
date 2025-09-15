import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useOccupiedSlots = (selectedDate: string | null, stylistId: string | null) => {
  const queryClient = useQueryClient();
  
  const query = useQuery({
    queryKey: ["occupiedSlots", selectedDate, stylistId],
    queryFn: async () => {
      if (!selectedDate || !stylistId) {
        return [];
      }

      // If a specific stylist is selected
      if (stylistId && stylistId !== 'any') {
        const { data, error } = await supabase
          .from("appointments")
          .select("appointment_time")
          .eq("appointment_date", selectedDate)
          .eq("stylist_id", stylistId)
          .in("status", ["confirmed", "pending"]);

        if (error) {
          console.error("Error fetching occupied slots:", error);
          return [];
        }

        return data?.map(apt => apt.appointment_time) || [];
      }

      // If 'any' stylist is selected
      if (stylistId === 'any') {
        // 1. Get all stylists
        const { data: stylists, error: stylistsError } = await supabase
          .from('stylists')
          .select('id');

        if (stylistsError) {
          console.error("Error fetching stylists:", stylistsError);
          return [];
        }
        const numStylists = stylists.length;

        // 2. Get all appointments for the date
        const { data: appointments, error: appointmentsError } = await supabase
          .from('appointments')
          .select('appointment_time')
          .eq('appointment_date', selectedDate)
          .in('status', ['confirmed', 'pending']);

        if (appointmentsError) {
          console.error("Error fetching appointments:", appointmentsError);
          return [];
        }

        // 3. Count appointments per time slot
        const appointmentsByTime: { [time: string]: number } = {};
        for (const apt of appointments) {
          appointmentsByTime[apt.appointment_time] = (appointmentsByTime[apt.appointment_time] || 0) + 1;
        }

        // 4. Find fully booked slots
        const fullyBookedSlots = Object.entries(appointmentsByTime)
          .filter(([_, count]) => count >= numStylists)
          .map(([time]) => time);

        return fullyBookedSlots;
      }

      return [];
    },
    enabled: !!selectedDate && !!stylistId,
    refetchOnWindowFocus: false,
    staleTime: 0, // Always fetch fresh data
  });

  // Function to add a slot locally
  const addOccupiedSlot = (timeSlot: string) => {
    if (!selectedDate || !stylistId) return;
    
    queryClient.setQueryData(
      ["occupiedSlots", selectedDate, stylistId],
      (oldData: string[] = []) => {
        if (!oldData.includes(timeSlot)) {
          return [...oldData, timeSlot];
        }
        return oldData;
      }
    );
  };

  return {
    ...query,
    addOccupiedSlot
  };
};
