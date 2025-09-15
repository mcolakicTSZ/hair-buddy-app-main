import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get current time
    const now = new Date();
    const thirtyMinutesAgo = new Date(now.getTime() - 30 * 60 * 1000);

    console.log("Tražim termine za automatsko završavanje...");
    console.log("Trenutno vrijeme:", now.toISOString());
    console.log("30 minuta prije:", thirtyMinutesAgo.toISOString());

    // Get appointments that should be auto-completed
    // - status is 'confirmed'
    // - appointment time was more than 30 minutes ago
    // - appointment date is today or in the past
    const { data: appointments, error } = await supabase
      .from("appointments")
      .select(`
        *,
        service:services(*),
        stylist:stylists(*)
      `)
      .eq("status", "confirmed")
      .lte("appointment_date", now.toISOString().split('T')[0])
      .or(`and(appointment_date.eq.${now.toISOString().split('T')[0]},appointment_time.lte.${now.toTimeString().slice(0, 5)})`);

    if (error) {
      console.error("Greška pri dohvaćanju termina za auto-završavanje:", error);
      throw error;
    }

    if (!appointments || appointments.length === 0) {
      console.log("Nema termina za automatsko završavanje");
      return new Response(JSON.stringify({
        success: true,
        message: "Nema termina za automatsko završavanje",
        details: {
          "auto_completed": 0,
          "emails_sent": 0
        }
      }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    console.log(`Pronađeno ${appointments.length} termina za provjeru`);

    let autoCompleted = 0;
    let emailsSent = 0;

    for (const appointment of appointments) {
      try {
        // Check if appointment time + 30 minutes has passed
        const appointmentDateTime = new Date(`${appointment.appointment_date}T${appointment.appointment_time}`);
        const appointmentEndTime = new Date(appointmentDateTime.getTime() + 30 * 60 * 1000);

        if (now >= appointmentEndTime) {
          console.log(`Auto-završavam termin za ${appointment.client_name} (${appointment.appointment_date} ${appointment.appointment_time})`);

          // Update appointment status to completed
          const { error: updateError } = await supabase
            .from("appointments")
            .update({ status: "completed" })
            .eq("id", appointment.id);

          if (updateError) {
            console.error(`Greška pri ažuriranju statusa za ${appointment.client_name}:`, updateError);
            continue;
          }

          autoCompleted++;

          // Send thank you email
          try {
            const emailData = {
              type: "thank-you",
              clientName: appointment.client_name,
              clientEmail: appointment.client_email,
              serviceName: appointment.service?.name || "Usluga",
              stylistName: appointment.stylist?.name || "Bilo koji slobodni frizer",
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
              console.error(`Greška pri slanju zahvale za ${appointment.client_email}:`, response.error);
            } else {
              console.log(`Zahvalnica poslana za ${appointment.client_email}`);
              emailsSent++;
            }
          } catch (emailError) {
            console.error(`Greška pri slanju zahvale za ${appointment.client_email}:`, emailError);
          }
        }
      } catch (error) {
        console.error(`Greška pri obradi termina ${appointment.id}:`, error);
      }
    }

    const result = {
      success: true,
      message: "Automatsko završavanje termina završeno",
      details: {
        "auto_completed": autoCompleted,
        "emails_sent": emailsSent,
        "total_checked": appointments.length
      }
    };

    console.log("Rezultat automatskog završavanja:", result);

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });

  } catch (error: any) {
    console.error("Greška u auto-complete-appointments funkciji:", error);
    
    return new Response(
      JSON.stringify({ 
        success: false,
        error: error.message,
        details: "Provjerite server logove za više informacija"
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);


