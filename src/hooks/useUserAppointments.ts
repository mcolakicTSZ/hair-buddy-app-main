import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const useUserAppointments = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: appointments = [], isLoading, error } = useQuery({
    queryKey: ['userAppointments', user?.id],
    queryFn: async () => {
      if (!user?.email) return [];
      
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          *,
          services (
            id,
            name,
            description,
            duration,
            price,
            category
          ),
          stylists (
            id,
            name,
            title,
            avatar_url,
            rating
          )
        `)
        .eq('client_email', user.email)
        .order('appointment_date', { ascending: true })
        .order('appointment_time', { ascending: true });

      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.email,
  });

  const cancelAppointment = useMutation({
    mutationFn: async (appointmentId: string) => {
      // First get appointment details for email
      const { data: appointment, error: fetchError } = await supabase
        .from('appointments')
        .select(`
          *,
          services (
            id,
            name,
            description,
            duration,
            price,
            category
          ),
          stylists (
            id,
            name,
            title,
            avatar_url,
            rating
          )
        `)
        .eq('id', appointmentId)
        .single();

      if (fetchError) throw fetchError;

      // Update appointment status
      const { error } = await supabase
        .from('appointments')
        .update({ status: 'cancelled' })
        .eq('id', appointmentId);

      if (error) throw error;

      // Send cancellation email
      try {
        const emailData = {
          type: "cancellation",
          clientName: appointment.client_name,
          clientEmail: appointment.client_email,
          serviceName: appointment.services?.name || "Usluga",
          stylistName: appointment.stylists?.name || "Bilo koji slobodni frizer",
          appointmentDate: new Date(appointment.appointment_date).toLocaleDateString('hr-HR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          }),
          appointmentTime: appointment.appointment_time,
          price: appointment.price,
          notes: appointment.notes
        };

        const response = await supabase.functions.invoke("send-appointment-email", {
          body: emailData
        });

        if (response.error) {
          console.error("Failed to send cancellation email:", response.error);
        } else {
          console.log("Cancellation email sent successfully");
        }
      } catch (emailError) {
        console.error("Error sending cancellation email:", emailError);
        // Don't fail the cancellation if email fails
      }

      return appointment;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userAppointments'] });
    },
  });

  return {
    appointments,
    isLoading,
    error,
    cancelAppointment,
  };
};
