import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Mail, Loader2 } from 'lucide-react';

export const EmailTestButton = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const testEmail = async () => {
    setIsLoading(true);
    
    try {
      const testData = {
        type: "confirmation",
        clientName: "Test Korisnik",
        clientEmail: "colakicmateo1@gmail.com", // Use your verified email for testing
        serviceName: "Test Usluga",
        stylistName: "Test Frizer",
        appointmentDate: "Ponedjeljak, 15. siječnja 2024.",
        appointmentTime: "10:00",
        price: 25,
        notes: "Test napomena"
      };

      const response = await supabase.functions.invoke("send-appointment-email", {
        body: testData
      });

      if (response.error) {
        console.error("Email test failed:", response.error);
        toast({
          title: "Email test neuspješan",
          description: `Greška: ${response.error.message}`,
          variant: "destructive",
        });
      } else {
        console.log("Email test successful:", response.data);
        toast({
          title: "Email test uspješan!",
          description: "Provjerite svoj inbox za test email.",
        });
      }
    } catch (error: any) {
      console.error("Email test error:", error);
      toast({
        title: "Email test greška",
        description: error.message || "Došlo je do neočekivane greške",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={testEmail}
      disabled={isLoading}
      className="w-full"
    >
      {isLoading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Testiranje...
        </>
      ) : (
        <>
          <Mail className="mr-2 h-4 w-4" />
          Testiraj Email
        </>
      )}
    </Button>
  );
};


