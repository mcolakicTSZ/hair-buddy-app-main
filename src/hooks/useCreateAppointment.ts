import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { hr } from "date-fns/locale";

interface CreateAppointmentData {
  client_name: string;
  client_email: string;
  client_phone: string;
  service_id: string;
  stylist_id: string | null;
  appointment_date: string;
  appointment_time: string;
  duration: number;
  price: number;
  notes?: string;
}

export const useCreateAppointment = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateAppointmentData) => {
      // Add a small delay to prevent rapid double submissions
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Note: Occupied slots are now checked in the UI, so we don't need to check here
      // The unique constraint on the database will still prevent duplicates
      
      // First, create the appointment with confirmed status
      const appointmentData = {
        ...data,
        status: 'confirmed' // Automatski potvrđujemo sve rezervacije
      };
      
      const { data: appointment, error } = await supabase
        .from("appointments")
        .insert(appointmentData)
        .select(`
          *,
          service:services(*),
          stylist:stylists(*)
        `)
        .single();

      if (error) throw error;

      // Send confirmation email
      try {
        const emailData = {
          type: "confirmation",
          clientName: data.client_name,
          clientEmail: data.client_email,
          serviceName: appointment.service?.name || "Usluga",
          stylistName: appointment.stylist?.name || "Bilo koji slobodni frizer",
          appointmentDate: format(new Date(data.appointment_date), "EEEE, d. MMMM yyyy.", { locale: hr }),
          appointmentTime: data.appointment_time,
          price: data.price,
          notes: data.notes
        };

        const response = await supabase.functions.invoke("send-appointment-email", {
          body: emailData
        });

        if (response.error) {
          console.error("Failed to send confirmation email:", response.error);
          console.error("Email response:", response);
        } else {
          console.log("Confirmation email sent successfully");
          console.log("Email response:", response.data);
        }
      } catch (emailError) {
        console.error("Error sending email:", emailError);
        // Don't fail the appointment creation if email fails
      }

      return appointment;
    },
    onSuccess: () => {
      // Invalidate occupied slots queries to refresh the UI
      queryClient.invalidateQueries({ queryKey: ["occupiedSlots"] });
      
      toast({
        title: "Rezervacija uspješna!",
        description: "Vaš termin je rezerviran. Poslat ćemo vam potvrdu na e-mail.",
      });
    },
    onError: (error) => {
      toast({
        title: "Greška pri rezervaciji",
        description: "Molimo pokušajte ponovno ili nas kontaktirajte.",
        variant: "destructive",
      });
      console.error("Error creating appointment:", error);
    },
  });
};