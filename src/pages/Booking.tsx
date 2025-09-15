import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import BarbershopNav from "@/components/BarbershopNav";
import BookingCalendar from "@/components/BookingCalendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { BookingData } from "@/types/booking";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  CheckCircle, 
  ChevronRight,
  ChevronLeft,
  Clock, 
  User, 
  Calendar, 
  Star,
  Sparkles,
  Phone,
  Mail,
  MapPin,
  Loader2,
  ArrowRight,
  Check,
  Scissors,
  UserCheck
} from "lucide-react";
import { useServices } from "@/hooks/useServices";
import { useStylists } from "@/hooks/useStylists";
import { useCreateAppointment } from "@/hooks/useCreateAppointment";
import { useAuth } from "@/contexts/AuthContext";
import { useNoShowHistory } from "@/hooks/useNoShowHistory";
import { useOccupiedSlots } from "@/hooks/useOccupiedSlots";
import { cn } from "@/lib/utils";

const Booking = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const serviceId = searchParams.get('service');
  const { toast } = useToast();
  const { user } = useAuth();
  
  // Fetch data from Supabase
  const { data: services = [], isLoading: servicesLoading } = useServices();
  const { data: stylists = [], isLoading: stylistsLoading } = useStylists();
  const createAppointment = useCreateAppointment();
  const { hasNoShowHistory, isLoading: noShowLoading } = useNoShowHistory();
  
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingData, setBookingData] = useState<any>({
    service: undefined,
    clientInfo: user ? {
      name: user.user_metadata?.name || '',
      email: user.email || '',
      phone: user.user_metadata?.phone || ''
    } : undefined
  });
  
  // Get occupied slots for selected date and stylist
  const { data: occupiedSlots = [], addOccupiedSlot } = useOccupiedSlots(
    bookingData?.date || null,
    bookingData?.stylist?.id || null
  );
  const [progressValue, setProgressValue] = useState(0);
  const [localOccupiedSlots, setLocalOccupiedSlots] = useState<string[]>([]);
  
  // Combine server data with local state
  const allOccupiedSlots = [...occupiedSlots, ...localOccupiedSlots];
  
  // Reset local occupied slots when date or stylist changes
  useEffect(() => {
    setLocalOccupiedSlots([]);
  }, [bookingData.date, bookingData.stylist?.id]);

  // Set service when services are loaded
  useEffect(() => {
    if (serviceId && services.length > 0 && !bookingData.service) {
      const selectedService = services.find((s: any) => s.id === serviceId);
      if (selectedService) {
        setBookingData(prev => ({ ...prev, service: selectedService }));
      }
    }
  }, [serviceId, services, bookingData.service]);

  // Update progress bar
  useEffect(() => {
    const targetProgress = ((step - 1) / 2) * 100;
    const timer = setTimeout(() => setProgressValue(targetProgress), 100);
    return () => clearTimeout(timer);
  }, [step]);

  // Update client info when user changes
  useEffect(() => {
    if (user) {
      setBookingData(prev => ({
        ...prev,
        clientInfo: {
          name: user.user_metadata?.name || '',
          email: user.email || '',
          phone: user.user_metadata?.phone || ''
        }
      }));
    }
  }, [user]);

  const handleServiceSelect = (serviceId: string) => {
    const service = services.find((s: any) => s.id === serviceId);
    setBookingData({ ...bookingData, service });
  };

  const handleStylistSelect = (stylistId: string) => {
    if (stylistId === 'any') {
      // Special case for "any available stylist"
      setBookingData({ 
        ...bookingData, 
        stylist: { 
          id: 'any', 
          name: 'Bilo koji slobodni frizer', 
          title: 'Automatski odabir',
          specialties: []
        } 
      });
    } else {
      const stylist = stylists.find((s: any) => s.id === stylistId);
      setBookingData({ ...bookingData, stylist });
    }
  };

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      // Use local date formatting to avoid timezone issues
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      setBookingData({ ...bookingData, date: `${year}-${month}-${day}` });
    }
  };

  const handleTimeSelect = (time: string) => {
    setBookingData({ ...bookingData, time });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Prevent double submission
    if (isSubmitting || createAppointment.isPending) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Save to database
      if (bookingData.service && bookingData.stylist && bookingData.date && bookingData.time && bookingData.clientInfo) {
        // If "any" stylist is selected, pick the first available stylist
        let actualStylistId = bookingData.stylist.id;
        if (actualStylistId === 'any') {
          actualStylistId = stylists.length > 0 ? stylists[0].id : null;
        }
        
        await createAppointment.mutateAsync({
          client_name: bookingData.clientInfo.name,
          client_email: bookingData.clientInfo.email,
          client_phone: bookingData.clientInfo.phone,
          service_id: bookingData.service.id,
          stylist_id: actualStylistId,
          appointment_date: bookingData.date,
          appointment_time: bookingData.time,
          duration: bookingData.service.duration,
          price: bookingData.service.price,
          notes: (e.target as any).notes?.value || ''
        });
        
        // Add the booked slot to local state immediately
        setLocalOccupiedSlots(prev => [...prev, bookingData.time]);
        
        // Small delay to ensure UI updates before navigation
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Navigate to thank you page
        navigate('/thank-you', { 
          state: { 
            bookingData: {
              ...bookingData,
              notes: (e.target as any).notes?.value || ''
            } 
          } 
        });
      }
    } catch (error) {
      console.error('Booking error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const canProceed = () => {
    switch(step) {
      case 1: return bookingData.service && bookingData.stylist;
      case 2: return bookingData.date && bookingData.time;
      case 3: return bookingData.clientInfo?.name && bookingData.clientInfo?.email && bookingData.clientInfo?.phone;
      default: return false;
    }
  };

  const stepInfo = [
    { icon: Scissors, title: "Usluga & Frizer", desc: "Odaberite tretman", color: "from-primary to-primary/70" },
    { icon: Calendar, title: "Datum & Vrijeme", desc: "Rezervirajte termin", color: "from-accent to-accent/70" },
    { icon: UserCheck, title: "Vaši podaci", desc: "Potvrdite rezervaciju", color: "from-primary to-accent" }
  ];

  return (
    <>
      <BarbershopNav />
      <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-primary opacity-20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-gradient-accent opacity-20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-primary/10 to-accent/10 rounded-full blur-3xl" />
        </div>
        
        <div className="container mx-auto px-4 py-12 relative z-10">
          <div className="max-w-5xl mx-auto">
            {/* Header */}
            <div className="text-center mb-12 animate-fade-in">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full mb-4">
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-primary">Online rezervacija</span>
              </div>
              <h1 className="text-5xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-4">
                Rezervirajte Svoj Termin
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Brzo i jednostavno rezerviranje u samo 3 koraka
              </p>
            </div>

            {/* Progress Steps */}
            <div className="mb-12">
              <div className="flex items-center justify-between relative px-8">
                {/* Progress Line Background */}
                <div className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-1 bg-muted/50 rounded-full overflow-hidden">
                  <Progress 
                    value={progressValue} 
                    className="h-full bg-transparent"
                  />
                  <div 
                    className="absolute inset-0 h-full bg-gradient-to-r from-primary via-accent to-primary transition-all duration-700 ease-out rounded-full"
                    style={{ 
                      width: `${progressValue}%`,
                      boxShadow: '0 0 20px rgba(var(--primary), 0.5)'
                    }}
                  />
                </div>
                
                {/* Step Indicators */}
                {stepInfo.map((info, i) => {
                  const Icon = info.icon;
                  const isActive = step === i + 1;
                  const isCompleted = step > i + 1;
                  
                  return (
                    <div 
                      key={i} 
                      className="relative z-10 flex flex-col items-center gap-3 group"
                      onClick={() => isCompleted && setStep(i + 1)}
                      style={{ 
                        cursor: isCompleted ? 'pointer' : 'default',
                        animation: isActive ? 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' : 'none'
                      }}
                    >
                      <div className="relative">
                        {/* Glow effect for active step */}
                        {isActive && (
                          <div className={`absolute inset-0 rounded-full bg-gradient-to-r ${info.color} blur-xl opacity-60 animate-pulse`} />
                        )}
                        
                        <div className={cn(
                          "relative w-16 h-16 rounded-full flex items-center justify-center",
                          "transition-all duration-500 transform",
                          isActive && "scale-110",
                          isCompleted && "group-hover:scale-105"
                        )}>
                          {/* Background gradient */}
                          <div className={cn(
                            "absolute inset-0 rounded-full",
                            isActive && `bg-gradient-to-br ${info.color} shadow-lg`,
                            isCompleted && "bg-gradient-primary shadow-md",
                            !isActive && !isCompleted && "bg-card border-2 border-muted"
                          )} />
                          
                          {/* Icon */}
                          <div className="relative">
                            {isCompleted ? (
                              <Check className="h-7 w-7 text-primary-foreground animate-scale-in" />
                            ) : (
                              <Icon className={cn(
                                "h-7 w-7 transition-colors",
                                isActive && "text-primary-foreground",
                                !isActive && "text-muted-foreground"
                              )} />
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-center space-y-1">
                        <p className={cn(
                          "font-semibold text-sm transition-colors",
                          isActive && "text-foreground",
                          !isActive && "text-muted-foreground"
                        )}>
                          {info.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {info.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 1: Service & Stylist Selection */}
            {step === 1 && (
              <div className="animate-fade-in space-y-6">
                {/* Service Selection */}
                {!bookingData.service ? (
                  <div className="animate-fade-in">
                    <div className="text-center mb-8">
                      <h3 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
                        Odaberite željenu uslugu
                      </h3>
                      <p className="text-muted-foreground">Kliknite na uslugu koju želite rezervirati</p>
                    </div>
                    
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {services.map((service, index) => (
                        <div
                          key={service.id}
                          onClick={() => handleServiceSelect(service.id)}
                          className="group relative cursor-pointer"
                          style={{ 
                            animation: `fade-in 0.5s ease-out ${index * 0.1}s both`,
                            animationFillMode: 'both'
                          }}
                        >
                          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-lg blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                          
                          <Card className="relative h-full border-muted/50 bg-card/50 backdrop-blur hover:border-primary/50 transition-all duration-500 transform hover:-translate-y-2 hover:shadow-2xl overflow-hidden">
                            {/* Popular badge */}
                            {service.popular && (
                              <div className="absolute -top-2 -right-2 z-10">
                                <div className="relative">
                                  <div className="absolute inset-0 bg-gradient-accent blur-md opacity-70 animate-pulse" />
                                  <Badge className="relative bg-gradient-accent text-accent-foreground px-3 py-1 shadow-lg">
                                    <Sparkles className="h-3 w-3 mr-1 animate-spin" style={{ animationDuration: '3s' }} />
                                    Popularno
                                  </Badge>
                                </div>
                              </div>
                            )}
                            
                            {/* Hover gradient overlay */}
                            <div className="absolute inset-0 bg-gradient-to-br from-primary/0 via-accent/0 to-primary/0 opacity-0 group-hover:opacity-10 transition-all duration-500" />
                            
                            <CardHeader className="relative pb-3">
                              <CardTitle className="text-xl font-bold group-hover:text-primary transition-colors duration-300">
                                {service.name}
                              </CardTitle>
                              {service.description && (
                                <CardDescription className="mt-2 text-sm">
                                  {service.description}
                                </CardDescription>
                              )}
                            </CardHeader>
                            
                            <CardContent className="relative space-y-4">
                              <div className="flex items-center justify-between py-3 px-4 bg-muted/30 rounded-lg">
                                <div className="flex items-center gap-2">
                                  <div className="p-2 bg-primary/10 rounded-full">
                                    <Clock className="h-4 w-4 text-primary" />
                                  </div>
                                  <span className="text-sm font-medium">{service.duration} min</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <span className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                                    €{service.price}
                                  </span>
                                </div>
                              </div>
                              
                              <Button 
                                variant="outline" 
                                className="w-full relative overflow-hidden group/btn border-primary/20 hover:border-primary"
                              >
                                <span className="absolute inset-0 bg-gradient-primary opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300" />
                                <span className="relative flex items-center justify-center gap-2 group-hover/btn:text-primary-foreground transition-colors">
                                  Odaberi uslugu
                                  <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                                </span>
                              </Button>
                            </CardContent>
                          </Card>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Selected Service Display */}
                    <div className="relative mb-8 animate-fade-in">
                      <div className="absolute inset-0 bg-gradient-to-r from-primary/30 to-accent/30 blur-2xl opacity-50" />
                      <Card className="relative overflow-hidden border-primary/30 bg-gradient-to-br from-card via-card/95 to-primary/5">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-primary" />
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex-1 space-y-3">
                              <div className="flex items-center gap-2">
                                <CheckCircle className="h-5 w-5 text-primary animate-scale-in" />
                                <p className="text-sm font-medium text-primary">Odabrana usluga</p>
                              </div>
                              <h3 className="text-2xl font-bold">
                                {bookingData.service.name}
                              </h3>
                              <div className="flex flex-wrap items-center gap-4">
                                <Badge variant="secondary" className="gap-1">
                                  <Clock className="h-3 w-3" />
                                  {bookingData.service.duration} min
                                </Badge>
                                <span className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                                  €{bookingData.service.price}
                                </span>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setBookingData({ ...bookingData, service: undefined, stylist: undefined })}
                              className="hover:bg-muted"
                            >
                              Promijeni
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Stylist Selection */}
                    <div>
                      <h3 className="text-2xl font-semibold mb-6 text-center">
                        Odaberite frizera
                      </h3>
                      
                      <div className="grid md:grid-cols-2 gap-4">
                        {/* Option for any available stylist */}
                        <div
                          onClick={() => handleStylistSelect('any')}
                          className={`group cursor-pointer animate-scale-in`}
                        >
                          <Card className={`h-full transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${
                            bookingData.stylist?.id === 'any' 
                              ? 'ring-2 ring-primary shadow-lg' 
                              : ''
                          }`}>
                            <CardContent className="p-6">
                              <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full bg-gradient-primary flex items-center justify-center">
                                  <User className="h-8 w-8 text-primary-foreground" />
                                </div>
                                <div className="flex-1">
                                  <h4 className="font-semibold text-lg">Bilo koji slobodni frizer</h4>
                                  <p className="text-sm text-muted-foreground">
                                    Automatski odabir prvog slobodnog
                                  </p>
                                  <Badge variant="secondary" className="mt-2">
                                    Najbrža opcija
                                  </Badge>
                                </div>
                                {bookingData.stylist?.id === 'any' && (
                                  <CheckCircle className="h-6 w-6 text-primary animate-scale-in" />
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        </div>

                        {/* Individual stylists */}
                        {stylists
                          .filter(stylist => {
                            // Filter stylists based on service category
                            const serviceCategory = bookingData.service?.category || '';
                            // This is simplified logic - in real app would check actual capabilities
                            return true; // Show all for now
                          })
                          .map((stylist, index) => (
                          <div
                            key={stylist.id}
                            onClick={() => handleStylistSelect(stylist.id)}
                            className={`group cursor-pointer animate-scale-in`}
                            style={{ animationDelay: `${(index + 1) * 50}ms` }}
                          >
                            <Card className={`h-full transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${
                              bookingData.stylist?.id === stylist.id 
                                ? 'ring-2 ring-primary shadow-lg' 
                                : ''
                            }`}>
                              <CardContent className="p-6">
                                <div className="flex items-start gap-4">
                                  <Avatar className="h-16 w-16 ring-2 ring-muted">
                                    <AvatarImage src={stylist.avatar_url} />
                                    <AvatarFallback className="bg-gradient-primary text-primary-foreground text-lg">
                                      {stylist.name.split(' ').map(n => n[0]).join('')}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div className="flex-1">
                                    <div className="flex items-start justify-between">
                                      <div>
                                        <h4 className="font-semibold text-lg">{stylist.name}</h4>
                                        <p className="text-sm text-muted-foreground">{stylist.title}</p>
                                      </div>
                                      {bookingData.stylist?.id === stylist.id && (
                                        <CheckCircle className="h-6 w-6 text-primary animate-scale-in" />
                                      )}
                                    </div>
                                    
                                    {stylist.rating && (
                                      <div className="flex items-center gap-1 mt-2">
                                        {[...Array(5)].map((_, i) => (
                                          <Star 
                                            key={i} 
                                            className={`h-4 w-4 ${
                                              i < Math.floor(stylist.rating!) 
                                                ? 'fill-yellow-500 text-yellow-500' 
                                                : 'text-muted-foreground'
                                            }`} 
                                          />
                                        ))}
                                        <span className="text-sm ml-1 font-medium">{stylist.rating}</span>
                                      </div>
                                    )}
                                    
                                    <div className="flex flex-wrap gap-1 mt-3">
                                      {stylist.specialties.slice(0, 3).map((specialty, i) => (
                                        <Badge key={i} variant="outline" className="text-xs">
                                          {specialty}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Continue button */}
                    <div className="flex justify-end pt-4">
                      <Button 
                        size="lg"
                        onClick={() => setStep(2)}
                        disabled={!bookingData.stylist}
                        className="group min-w-[200px]"
                      >
                        Nastavi na odabir termina
                        <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Date & Time Selection */}
            {step === 2 && (
              <div className="animate-fade-in">
                <BookingCalendar
                  onDateSelect={handleDateSelect}
                  onTimeSelect={handleTimeSelect}
                  selectedDate={bookingData.date ? new Date(bookingData.date) : undefined}
                  selectedTime={bookingData.time}
                  occupiedSlots={allOccupiedSlots}
                />
                <div className="flex gap-4 mt-6">
                  <Button 
                    variant="outline" 
                    size="lg"
                    onClick={() => setStep(1)}
                    className="flex-1"
                  >
                    Natrag
                  </Button>
                  <Button 
                    size="lg"
                    onClick={() => setStep(3)}
                    disabled={!canProceed()}
                    className="flex-1 group"
                  >
                    Nastavi na kontakt podatke
                    <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Contact Information */}
            {step === 3 && (
              <div className="animate-fade-in">
                <div className="grid lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2">
                    <Card className="hover:shadow-lg transition-all duration-300">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <User className="h-5 w-5 text-primary" />
                          Vaši kontakt podaci
                        </CardTitle>
                        <CardDescription>
                          Unesite svoje podatke za potvrdu rezervacije
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        {hasNoShowHistory && (
                          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                            <div className="flex items-start gap-3">
                              <div className="flex-shrink-0">
                                <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                                  <span className="text-red-600 text-sm font-bold">⚠️</span>
                                </div>
                              </div>
                              <div className="flex-1">
                                <h4 className="text-sm font-semibold text-red-800 mb-1">
                                  Upozorenje o propuštenim terminima
                                </h4>
                                <p className="text-sm text-red-700">
                                  Primijetili smo da ste u prošlosti propustili termin(e) bez najave. 
                                  Molimo vas da se pridržavate zakazanih termina ili ih otkažete najmanje 24 sata unapred.
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                        <form onSubmit={handleSubmit} className="space-y-4">
                          <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="name" className="flex items-center gap-2">
                                <User className="h-4 w-4 text-muted-foreground" />
                                Ime i prezime
                              </Label>
                              <Input
                                id="name"
                                required
                                placeholder="Unesite ime i prezime"
                                value={bookingData.clientInfo?.name || ''}
                                onChange={(e) => setBookingData({
                                  ...bookingData,
                                  clientInfo: {
                                    ...bookingData.clientInfo!,
                                    name: e.target.value,
                                    email: bookingData.clientInfo?.email || '',
                                    phone: bookingData.clientInfo?.phone || '',
                                  }
                                })}
                                disabled={!!user?.user_metadata?.name}
                              />
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor="phone" className="flex items-center gap-2">
                                <Phone className="h-4 w-4 text-muted-foreground" />
                                Telefon
                              </Label>
                              <Input
                                id="phone"
                                type="tel"
                                required
                                placeholder="+385 91 234 5678"
                                value={bookingData.clientInfo?.phone || ''}
                                onChange={(e) => setBookingData({
                                  ...bookingData,
                                  clientInfo: {
                                    ...bookingData.clientInfo!,
                                    phone: e.target.value,
                                    name: bookingData.clientInfo?.name || '',
                                    email: bookingData.clientInfo?.email || '',
                                  }
                                })}
                                disabled={!!user?.user_metadata?.phone}
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="email" className="flex items-center gap-2">
                              <Mail className="h-4 w-4 text-muted-foreground" />
                              E-mail adresa
                            </Label>
                            <Input
                              id="email"
                              type="email"
                              required
                              placeholder="vasa.email@primjer.com"
                              value={bookingData.clientInfo?.email || ''}
                              onChange={(e) => setBookingData({
                                ...bookingData,
                                clientInfo: {
                                  ...bookingData.clientInfo!,
                                  email: e.target.value,
                                  name: bookingData.clientInfo?.name || '',
                                  phone: bookingData.clientInfo?.phone || '',
                                }
                              })}
                              disabled={!!user?.email}
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="notes">Napomene (opciono)</Label>
                            <Textarea
                              id="notes"
                              placeholder="Dodatne napomene ili posebni zahtjevi..."
                              rows={3}
                              className="resize-none"
                            />
                          </div>

                          <div className="flex gap-4 pt-4">
                            <Button 
                              type="button"
                              variant="outline" 
                              size="lg"
                              onClick={() => setStep(2)}
                              className="flex-1"
                            >
                              Natrag
                            </Button>
                            <Button 
                              type="submit"
                              variant="gradient"
                              size="lg"
                              className="flex-1"
                            >
                              Potvrdi rezervaciju
                            </Button>
                          </div>
                        </form>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Booking Summary */}
                  <div className="lg:sticky lg:top-20">
                    <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Sparkles className="h-5 w-5 text-primary" />
                          Pregled rezervacije
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {bookingData.service && (
                          <div className="pb-3 border-b border-muted">
                            <p className="text-sm text-muted-foreground mb-1">Usluga</p>
                            <p className="font-semibold">{bookingData.service.name}</p>
                            <div className="flex justify-between text-sm mt-1">
                              <span className="text-muted-foreground">{bookingData.service.duration} min</span>
                              <span className="font-bold text-primary">€{bookingData.service.price}</span>
                            </div>
                          </div>
                        )}
                        
                        {bookingData.stylist && (
                          <div className="pb-3 border-b border-muted">
                            <p className="text-sm text-muted-foreground mb-1">Frizer</p>
                            <div className="flex items-center gap-2">
                              <Avatar className="h-10 w-10">
                                <AvatarImage src={bookingData.stylist.avatar} />
                                <AvatarFallback>{bookingData.stylist.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-semibold">{bookingData.stylist.name}</p>
                                <p className="text-xs text-muted-foreground">{bookingData.stylist.title}</p>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {bookingData.date && bookingData.time && (
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">Termin</p>
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-primary" />
                              <p className="font-semibold">{bookingData.date}</p>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <Clock className="h-4 w-4 text-primary" />
                              <p className="font-semibold">{bookingData.time}</p>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Booking;