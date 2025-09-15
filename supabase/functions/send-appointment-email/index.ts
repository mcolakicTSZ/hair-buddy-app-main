import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AppointmentEmailRequest {
  type: "confirmation" | "reminder" | "cancellation" | "no-show" | "thank-you";
  clientName: string;
  clientEmail: string;
  serviceName: string;
  stylistName: string;
  appointmentDate: string;
  appointmentTime: string;
  price: number;
  notes?: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const data: AppointmentEmailRequest = await req.json();
    
    let subject = "";
    let html = "";
    
    if (data.type === "confirmation") {
      subject = "Potvrda rezervacije - Studio Glamour";
      html = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 30px;
              border-radius: 10px 10px 0 0;
              text-align: center;
            }
            .content {
              background: #f9fafb;
              padding: 30px;
              border-radius: 0 0 10px 10px;
            }
            .appointment-details {
              background: white;
              padding: 20px;
              border-radius: 8px;
              margin: 20px 0;
              border-left: 4px solid #667eea;
            }
            .detail-row {
              display: flex;
              justify-content: space-between;
              padding: 10px 0;
              border-bottom: 1px solid #e5e7eb;
            }
            .detail-row:last-child {
              border-bottom: none;
            }
            .label {
              font-weight: 600;
              color: #6b7280;
            }
            .value {
              color: #111827;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              color: #6b7280;
              font-size: 14px;
            }
            .button {
              display: inline-block;
              background: #667eea;
              color: white;
              padding: 12px 24px;
              border-radius: 6px;
              text-decoration: none;
              margin: 20px 0;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>✨ Rezervacija Potvrđena!</h1>
            <p>Hvala vam što ste odabrali Studio Glamour</p>
          </div>
          
          <div class="content">
            <p>Poštovani/a <strong>${data.clientName}</strong>,</p>
            
            <p>S veseljem vam potvrđujemo da je vaša rezervacija uspješno zaprimljena!</p>
            
            <div class="appointment-details">
              <h3 style="margin-top: 0;">📅 Detalji termina:</h3>
              
              <div class="detail-row">
                <span class="label">Usluga:</span>
                <span class="value">${data.serviceName}</span>
              </div>
              
              <div class="detail-row">
                <span class="label">Frizer:</span>
                <span class="value">${data.stylistName}</span>
              </div>
              
              <div class="detail-row">
                <span class="label">Datum:</span>
                <span class="value">${data.appointmentDate}</span>
              </div>
              
              <div class="detail-row">
                <span class="label">Vrijeme:</span>
                <span class="value">${data.appointmentTime}</span>
              </div>
              
              <div class="detail-row">
                <span class="label">Cijena:</span>
                <span class="value"><strong>€${data.price}</strong></span>
              </div>
              
              ${data.notes ? `
              <div class="detail-row">
                <span class="label">Napomene:</span>
                <span class="value">${data.notes}</span>
              </div>
              ` : ''}
            </div>
            
            <div style="background: #fef3c7; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 0;"><strong>⏰ Podsjetnik:</strong> Molimo vas da dođete 5 minuta ranije zbog prijave.</p>
            </div>
            
            <p><strong>📍 Lokacija:</strong><br>
            Studio Glamour<br>
            Ilica 123, 10000 Zagreb<br>
            Tel: +385 1 234 5678</p>
            
            <p>Ako trebate otkazati ili promijeniti termin, molimo vas da nas kontaktirate najmanje 24 sata unaprijed.</p>
            
            <div class="footer">
              <p>Radujemo se vašem dolasku!</p>
              <p><strong>Studio Glamour Tim</strong></p>
              <p style="font-size: 12px; color: #9ca3af;">
                Ova e-mail poruka je automatski generirana. Molimo vas da ne odgovarate na nju.<br>
                Za sva pitanja kontaktirajte nas na: info@studioglamour.hr
              </p>
            </div>
          </div>
        </body>
        </html>
      `;
    } else if (data.type === "reminder") {
      subject = "Podsjetnik na termin - Studio Glamour";
      html = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 30px;
              border-radius: 10px 10px 0 0;
              text-align: center;
            }
            .content {
              background: #f9fafb;
              padding: 30px;
              border-radius: 0 0 10px 10px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>⏰ Podsjetnik na termin</h1>
            <p>Vaš termin je sutra!</p>
          </div>
          
          <div class="content">
            <p>Poštovani/a <strong>${data.clientName}</strong>,</p>
            
            <p>Podsjetimo vas da imate zakazan termin sutra:</p>
            
            <ul>
              <li><strong>Usluga:</strong> ${data.serviceName}</li>
              <li><strong>Frizer:</strong> ${data.stylistName}</li>
              <li><strong>Datum:</strong> ${data.appointmentDate}</li>
              <li><strong>Vrijeme:</strong> ${data.appointmentTime}</li>
              <li><strong>Cijena:</strong> €${data.price}</li>
            </ul>
            
            <p>Molimo vas da dođete 5 minuta ranije.</p>
            
            <p>Vidimo se sutra!</p>
            <p><strong>Studio Glamour Tim</strong></p>
          </div>
        </body>
        </html>
      `;
    } else if (data.type === "cancellation") {
      subject = "Termin otkazan - Studio Glamour";
      html = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
              color: white;
              padding: 30px;
              border-radius: 10px 10px 0 0;
              text-align: center;
            }
            .content {
              background: #f9fafb;
              padding: 30px;
              border-radius: 0 0 10px 10px;
            }
            .appointment-details {
              background: white;
              padding: 20px;
              border-radius: 8px;
              margin: 20px 0;
              border-left: 4px solid #dc2626;
            }
            .detail-row {
              display: flex;
              justify-content: space-between;
              padding: 10px 0;
              border-bottom: 1px solid #e5e7eb;
            }
            .detail-row:last-child {
              border-bottom: none;
            }
            .label {
              font-weight: 600;
              color: #6b7280;
            }
            .value {
              color: #111827;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              color: #6b7280;
              font-size: 14px;
            }
            .button {
              display: inline-block;
              background: #667eea;
              color: white;
              padding: 12px 24px;
              border-radius: 6px;
              text-decoration: none;
              margin: 20px 0;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>❌ Termin Otkazan</h1>
            <p>Vaš termin je uspješno otkazan</p>
          </div>
          
          <div class="content">
            <p>Poštovani/a <strong>${data.clientName}</strong>,</p>
            
            <p>Potvrđujemo da je vaš termin uspješno otkazan.</p>
            
            <div class="appointment-details">
              <h3 style="margin-top: 0;">📅 Otkazani termin:</h3>
              
              <div class="detail-row">
                <span class="label">Usluga:</span>
                <span class="value">${data.serviceName}</span>
              </div>
              
              <div class="detail-row">
                <span class="label">Frizer:</span>
                <span class="value">${data.stylistName}</span>
              </div>
              
              <div class="detail-row">
                <span class="label">Datum:</span>
                <span class="value">${data.appointmentDate}</span>
              </div>
              
              <div class="detail-row">
                <span class="label">Vrijeme:</span>
                <span class="value">${data.appointmentTime}</span>
              </div>
              
              <div class="detail-row">
                <span class="label">Cijena:</span>
                <span class="value">€${data.price}</span>
              </div>
            </div>
            
            <div style="background: #fef3c7; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 0;"><strong>💡 Informacija:</strong> Ako želite rezervirati novi termin, možete to učiniti putem naše web stranice ili nas kontaktirati telefonom.</p>
            </div>
            
            <p><strong>📍 Kontakt:</strong><br>
            Studio Glamour<br>
            Ilica 123, 10000 Zagreb<br>
            Tel: +385 1 234 5678<br>
            Email: info@studioglamour.hr</p>
            
            <p>Hvala vam što ste odabrali Studio Glamour. Radujemo se vašem sljedećem posjetu!</p>
            
            <div class="footer">
              <p><strong>Studio Glamour Tim</strong></p>
              <p style="font-size: 12px; color: #9ca3af;">
                Ova e-mail poruka je automatski generirana. Molimo vas da ne odgovarate na nju.<br>
                Za sva pitanja kontaktirajte nas na: info@studioglamour.hr
              </p>
            </div>
          </div>
        </body>
        </html>
      `;
    } else if (data.type === "no-show") {
      subject = "Obavještenje o propuštenom terminu - Studio Glamour";
      html = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #dc2626, #b91c1c);
              color: white;
              padding: 30px;
              text-align: center;
              border-radius: 10px 10px 0 0;
            }
            .content {
              background: #f8fafc;
              padding: 30px;
              border-radius: 0 0 10px 10px;
              border: 1px solid #e2e8f0;
            }
            .warning-box {
              background: #fef2f2;
              border: 2px solid #fecaca;
              border-radius: 8px;
              padding: 20px;
              margin: 20px 0;
              text-align: center;
            }
            .warning-icon {
              font-size: 48px;
              margin-bottom: 10px;
            }
            .appointment-details {
              background: white;
              border-radius: 8px;
              padding: 20px;
              margin: 20px 0;
              border-left: 4px solid #dc2626;
            }
            .detail-row {
              display: flex;
              justify-content: space-between;
              margin: 10px 0;
              padding: 8px 0;
              border-bottom: 1px solid #f1f5f9;
            }
            .detail-row:last-child {
              border-bottom: none;
            }
            .detail-label {
              font-weight: 600;
              color: #64748b;
            }
            .detail-value {
              color: #1e293b;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px solid #e2e8f0;
              color: #64748b;
              font-size: 14px;
            }
            .contact-info {
              background: #f1f5f9;
              padding: 15px;
              border-radius: 8px;
              margin: 20px 0;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>⚠️ Propušten termin</h1>
            <p>Studio Glamour</p>
          </div>
          
          <div class="content">
            <p>Poštovani/a <strong>${data.clientName}</strong>,</p>
            
            <div class="warning-box">
              <div class="warning-icon">⚠️</div>
              <h2 style="color: #dc2626; margin: 0;">Niste se pojavili na zakazanom terminu</h2>
              <p style="margin: 10px 0 0 0; color: #7f1d1d;">
                Nažalost, niste se pojavili na vašem zakazanom terminu.
              </p>
            </div>

            <div class="appointment-details">
              <h3 style="margin-top: 0; color: #1e293b;">Detalji propuštenog termina:</h3>
              <div class="detail-row">
                <span class="detail-label">Usluga:</span>
                <span class="detail-value">${data.serviceName}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Frizer:</span>
                <span class="detail-value">${data.stylistName}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Datum:</span>
                <span class="detail-value">${data.appointmentDate}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Vrijeme:</span>
                <span class="detail-value">${data.appointmentTime}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Cijena:</span>
                <span class="detail-value">€${data.price}</span>
              </div>
            </div>

            <div class="contact-info">
              <h3 style="margin-top: 0; color: #1e293b;">Što možete učiniti:</h3>
              <ul style="color: #475569;">
                <li><strong>Rezervirajte novi termin</strong> - možete se ponovno rezervirati kada god želite</li>
                <li><strong>Kontaktirajte nas</strong> - ako imate pitanja ili objašnjenja</li>
                <li><strong>Otkazujte unapred</strong> - molimo vas da otkažete termin najmanje 24 sata unapred</li>
              </ul>
            </div>

            <p style="color: #475569;">
              Razumijemo da se ponekad mogu dogoditi neočekivane situacije. 
              Molimo vas da nas kontaktirate ako imate pitanja ili objašnjenja.
            </p>

            <div class="footer">
              <p>
                <strong>Studio Glamour</strong><br>
                📍 Ilica 123, 10000 Zagreb<br>
                📞 +385 1 234 5678<br>
                📧 info@studioglamour.hr
              </p>
              <p style="font-size: 12px; margin-top: 15px;">
                Ova e-mail poruka je automatski generirana. Molimo vas da ne odgovarate na nju.<br>
                Za sva pitanja kontaktirajte nas na: info@studioglamour.hr
              </p>
            </div>
          </div>
        </body>
        </html>
      `;
    } else if (data.type === "thank-you") {
      subject = "Hvala vam na posjeti - Studio Glamour";
      html = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #059669, #047857);
              color: white;
              padding: 30px;
              text-align: center;
              border-radius: 10px 10px 0 0;
            }
            .content {
              background: #f8fafc;
              padding: 30px;
              border-radius: 0 0 10px 10px;
              border: 1px solid #e2e8f0;
            }
            .thank-you-box {
              background: #f0fdf4;
              border: 2px solid #bbf7d0;
              border-radius: 8px;
              padding: 20px;
              margin: 20px 0;
              text-align: center;
            }
            .thank-you-icon {
              font-size: 48px;
              margin-bottom: 10px;
            }
            .appointment-details {
              background: white;
              border-radius: 8px;
              padding: 20px;
              margin: 20px 0;
              border: 1px solid #e2e8f0;
            }
            .detail-row {
              display: flex;
              justify-content: space-between;
              padding: 8px 0;
              border-bottom: 1px solid #f1f5f9;
            }
            .detail-row:last-child {
              border-bottom: none;
            }
            .detail-label {
              font-weight: 600;
              color: #475569;
            }
            .detail-value {
              color: #1e293b;
            }
            .contact-info {
              background: white;
              border-radius: 8px;
              padding: 20px;
              margin: 20px 0;
              border: 1px solid #e2e8f0;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px solid #e2e8f0;
              color: #64748b;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🙏 Hvala vam na posjeti!</h1>
            <p>Vaš termin je uspješno završen</p>
          </div>
          
          <div class="content">
            <p>Poštovani/a <strong>${data.clientName}</strong>,</p>
            
            <div class="thank-you-box">
              <div class="thank-you-icon">✨</div>
              <h2 style="margin: 0; color: #047857;">Hvala vam što ste odabrali Studio Glamour!</h2>
              <p style="margin: 10px 0 0 0; color: #047857;">
                Nadamo se da ste zadovoljni uslugom i da ćete nas ponovno posjetiti.
              </p>
            </div>

            <div class="appointment-details">
              <h3 style="margin-top: 0; color: #1e293b;">Detalji završenog termina:</h3>
              <div class="detail-row">
                <span class="detail-label">Usluga:</span>
                <span class="detail-value">${data.serviceName}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Frizer:</span>
                <span class="detail-value">${data.stylistName}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Datum:</span>
                <span class="detail-value">${data.appointmentDate}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Vrijeme:</span>
                <span class="detail-value">${data.appointmentTime}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Cijena:</span>
                <span class="detail-value">€${data.price}</span>
              </div>
            </div>

            <div class="contact-info">
              <h3 style="margin-top: 0; color: #1e293b;">Sljedeći koraci:</h3>
              <ul style="color: #475569;">
                <li><strong>Rezervirajte novi termin</strong> - možete se rezervirati online kada god želite</li>
                <li><strong>Ostavite recenziju</strong> - vaše mišljenje nam je važno</li>
                <li><strong>Pratite nas</strong> - na društvenim mrežama za najnovije ponude</li>
              </ul>
            </div>

            <p style="color: #475569;">
              Ako imate bilo kakva pitanja ili sugestije, slobodno nas kontaktirajte. 
              Vaše zadovoljstvo je naš prioritet!
            </p>

            <div class="footer">
              <p>
                <strong>Studio Glamour</strong><br>
                📍 Ilica 123, 10000 Zagreb<br>
                📞 +385 1 234 5678<br>
                📧 info@studioglamour.hr
              </p>
              <p style="font-size: 12px; margin-top: 15px;">
                Ova e-mail poruka je automatski generirana. Molimo vas da ne odgovarate na nju.<br>
                Za sva pitanja kontaktirajte nas na: info@studioglamour.hr
              </p>
            </div>
          </div>
        </body>
        </html>
      `;
    }

    // For development, we'll use the verified email domain
    // In production, you should use your own domain like "noreply@yourdomain.com"
    const fromEmail = "Studio Glamour <onboarding@resend.dev>";

    const emailResponse = await resend.emails.send({
      from: fromEmail,
      to: [data.clientEmail],
      subject: subject,
      html: html,
    });

    console.log("Email uspješno poslan:", emailResponse);
    console.log("Detalji email-a:", {
      from: fromEmail,
      to: data.clientEmail,
      subject: subject,
      type: data.type
    });

    return new Response(JSON.stringify({
      success: true,
      message: "Email uspješno poslan",
      emailResponse
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Greška u send-appointment-email funkciji:", error);
    console.error("Detalji greške:", {
      message: error.message,
      stack: error.stack,
      emailData: {
        to: data?.clientEmail,
        type: data?.type,
        from: fromEmail
      }
    });
    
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