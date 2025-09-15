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
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const tomorrow12h = new Date(now.getTime() + 12 * 60 * 60 * 1000);

    // Format dates for database query
    const tomorrowDate = tomorrow.toISOString().split('T')[0];
    const tomorrow12hDate = tomorrow12h.toISOString().split('T')[0];

    console.log("Tražim termine za podsjetnike...");
    console.log("Danas:", now.toISOString());
    console.log("Sutra (24h):", tomorrowDate);
    console.log("Sutra (12h):", tomorrow12hDate);

    // Get appointments for tomorrow (24h reminder)
    const { data: appointments24h, error: error24h } = await supabase
      .from("appointments")
      .select(`
        *,
        service:services(*),
        stylist:stylists(*)
      `)
      .eq("appointment_date", tomorrowDate)
      .eq("status", "confirmed");

    if (error24h) {
      console.error("Greška pri dohvaćanju termina za 24h podsjetnik:", error24h);
    }

    // Get appointments for tomorrow 12h (12h reminder)
    const { data: appointments12h, error: error12h } = await supabase
      .from("appointments")
      .select(`
        *,
        service:services(*),
        stylist:stylists(*)
      `)
      .eq("appointment_date", tomorrow12hDate)
      .eq("status", "confirmed");

    if (error12h) {
      console.error("Greška pri dohvaćanju termina za 12h podsjetnik:", error12h);
    }

    let sent24h = 0;
    let sent12h = 0;

    // Send 24h reminders
    if (appointments24h && appointments24h.length > 0) {
      console.log(`Pronađeno ${appointments24h.length} termina za 24h podsjetnik`);
      
      for (const appointment of appointments24h) {
        try {
          const emailData = {
            type: "reminder",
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
            console.error(`Greška pri slanju 24h podsjetnika za ${appointment.client_email}:`, response.error);
          } else {
            console.log(`24h podsjetnik poslan za ${appointment.client_email}`);
            sent24h++;
          }
        } catch (error) {
          console.error(`Greška pri slanju 24h podsjetnika za ${appointment.client_email}:`, error);
        }
      }
    }

    // Send 12h reminders
    if (appointments12h && appointments12h.length > 0) {
      console.log(`Pronađeno ${appointments12h.length} termina za 12h podsjetnik`);
      
      for (const appointment of appointments12h) {
        try {
          const emailData = {
            type: "reminder",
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
            console.error(`Greška pri slanju 12h podsjetnika za ${appointment.client_email}:`, response.error);
          } else {
            console.log(`12h podsjetnik poslan za ${appointment.client_email}`);
            sent12h++;
          }
        } catch (error) {
          console.error(`Greška pri slanju 12h podsjetnika za ${appointment.client_email}:`, error);
        }
      }
    }

    const result = {
      success: true,
      message: "Podsjetnici uspješno poslani",
      details: {
        "24h_podsjetnici": sent24h,
        "12h_podsjetnici": sent12h,
        "ukupno_poslano": sent24h + sent12h
      }
    };

    console.log("Rezultat slanja podsjetnika:", result);

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });

  } catch (error: any) {
    console.error("Greška u send-reminders funkciji:", error);
    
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


