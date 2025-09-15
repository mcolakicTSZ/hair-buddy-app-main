import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import BarbershopNav from "@/components/BarbershopNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  CheckCircle, 
  Calendar, 
  Clock, 
  User, 
  Mail, 
  Phone, 
  MapPin,
  Sparkles,
  Download,
  Share2,
  ArrowLeft,
  Star
} from "lucide-react";
import { BookingData } from "@/types/booking";
import { format } from "date-fns";
import { hr } from "date-fns/locale";
import confetti from "canvas-confetti";

const ThankYou = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [bookingData, setBookingData] = useState<BookingData | null>(null);

  useEffect(() => {
    // Get booking data from navigation state
    const data = location.state?.bookingData;
    if (!data) {
      // If no data, redirect to booking page
      navigate('/booking');
      return;
    }
    setBookingData(data);

    // Trigger confetti animation
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
      });
    }, 250);

    return () => clearInterval(interval);
  }, [location.state, navigate]);

  if (!bookingData) {
    return null;
  }

  const bookingDate = bookingData.date ? new Date(bookingData.date) : new Date();

  return (
    <>
      <BarbershopNav />
      <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse delay-1000" />
        </div>

        <div className="container mx-auto px-4 py-12 relative z-10">
          <div className="max-w-3xl mx-auto">
            {/* Success Animation */}
            <div className="text-center mb-8 animate-fade-in">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-primary rounded-full mb-4 animate-scale-in">
                <CheckCircle className="h-10 w-10 text-primary-foreground" />
              </div>
              
              <h1 className="text-4xl font-bold text-foreground mb-4">
                Rezervacija Uspješno Potvrđena!
              </h1>
              
              <p className="text-xl text-muted-foreground">
                Vaš termin je rezerviran. Poslat ćemo vam potvrdu na e-mail.
              </p>
              
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full mt-4">
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-primary">
                  Broj rezervacije: #RES{Math.random().toString(36).substr(2, 9).toUpperCase()}
                </span>
              </div>
            </div>

            {/* Main Booking Details Card */}
            <Card className="shadow-xl animate-fade-in" style={{ animationDelay: '200ms' }}>
              <CardHeader className="bg-gradient-to-r from-primary/10 to-accent/10">
                <CardTitle className="text-2xl flex items-center gap-2">
                  <Calendar className="h-6 w-6 text-primary" />
                  Detalji Rezervacije
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {/* Service & Stylist */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Usluga</p>
                      <p className="text-xl font-semibold">{bookingData.service?.name}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <Badge variant="outline" className="text-xs">
                          <Clock className="h-3 w-3 mr-1" />
                          {bookingData.service?.duration} min
                        </Badge>
                        <Badge variant="secondary" className="text-xs font-bold">
                          €{bookingData.service?.price}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Frizer</p>
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center">
                          <User className="h-6 w-6 text-primary-foreground" />
                        </div>
                        <div>
                          <p className="text-xl font-semibold">{bookingData.stylist?.name}</p>
                          <p className="text-sm text-muted-foreground">{bookingData.stylist?.title}</p>
                        </div>
                      </div>
                      {bookingData.stylist?.rating && (
                        <div className="flex items-center gap-1 mt-2">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`h-4 w-4 ${
                                i < Math.floor(bookingData.stylist?.rating || 0) 
                                  ? 'fill-yellow-500 text-yellow-500' 
                                  : 'text-muted-foreground'
                              }`} 
                            />
                          ))}
                          <span className="text-sm ml-1">{bookingData.stylist.rating}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Date & Time */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Calendar className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Datum</p>
                      <p className="font-semibold">
                        {format(bookingDate, "EEEE, d. MMMM yyyy.", { locale: hr })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                      <Clock className="h-5 w-5 text-accent" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Vrijeme</p>
                      <p className="font-semibold">{bookingData.time}</p>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Client Information */}
                <div>
                  <p className="text-sm text-muted-foreground mb-3">Kontakt podaci</p>
                  <div className="grid gap-3">
                    <div className="flex items-center gap-3">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span>{bookingData.clientInfo?.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span>{bookingData.clientInfo?.email}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span>{bookingData.clientInfo?.phone}</span>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Location */}
                <div className="bg-muted/50 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-semibold">Studio Glamour</p>
                      <p className="text-sm text-muted-foreground">
                        Ilica 123, 10000 Zagreb<br />
                        Tel: +385 1 234 5678
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center animate-fade-in" style={{ animationDelay: '400ms' }}>
              <Button 
                size="lg" 
                variant="outline"
                onClick={() => window.print()}
                className="group"
              >
                <Download className="mr-2 h-4 w-4 group-hover:animate-bounce" />
                Isprintaj potvrdu
              </Button>
              
              <Button 
                size="lg" 
                variant="outline"
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: 'Moja rezervacija - Studio Glamour',
                      text: `Rezervirao/la sam termin ${bookingData.date} u ${bookingData.time}`,
                    });
                  }
                }}
                className="group"
              >
                <Share2 className="mr-2 h-4 w-4 group-hover:rotate-12 transition-transform" />
                Podijeli
              </Button>
              
              <Button 
                size="lg" 
                variant="gradient"
                onClick={() => navigate('/')}
                className="group"
              >
                <ArrowLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                Povratak na početnu
              </Button>
            </div>

            {/* Info Cards */}
            <div className="mt-12 grid md:grid-cols-3 gap-4">
              <Card className="text-center hover:shadow-lg transition-all duration-300 animate-fade-in" style={{ animationDelay: '600ms' }}>
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Mail className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">E-mail potvrda</h3>
                  <p className="text-sm text-muted-foreground">
                    Poslat ćemo vam e-mail s detaljima rezervacije
                  </p>
                </CardContent>
              </Card>

              <Card className="text-center hover:shadow-lg transition-all duration-300 animate-fade-in" style={{ animationDelay: '700ms' }}>
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Phone className="h-6 w-6 text-accent" />
                  </div>
                  <h3 className="font-semibold mb-2">SMS podsjetnik</h3>
                  <p className="text-sm text-muted-foreground">
                    Primit ćete SMS podsjetnik 24h prije termina
                  </p>
                </CardContent>
              </Card>

              <Card className="text-center hover:shadow-lg transition-all duration-300 animate-fade-in" style={{ animationDelay: '800ms' }}>
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Sparkles className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">Priprema</h3>
                  <p className="text-sm text-muted-foreground">
                    Dođite 5 minuta ranije zbog prijave
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ThankYou;