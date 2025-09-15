import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useUserAppointments } from '@/hooks/useUserAppointments';
import BarbershopNav from '@/components/BarbershopNav';
import { EditProfileForm } from '@/components/EditProfileForm';
import { EmailTestButton } from '@/components/EmailTestButton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  User,
  Calendar,
  Clock,
  Scissors,
  Star,
  Phone,
  Mail,
  MapPin,
  X,
  Loader2,
  CheckCircle,
  AlertCircle,
  Edit,
  Trash2,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format, parseISO, isAfter, isBefore, addDays } from 'date-fns';
import { hr } from 'date-fns/locale';

const Account = () => {
  const { user, signOut } = useAuth();
  const { appointments, isLoading, cancelAppointment } = useUserAppointments();
  const { toast } = useToast();
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const handleCancelAppointment = async (appointmentId: string) => {
    setCancellingId(appointmentId);
    try {
      await cancelAppointment.mutateAsync(appointmentId);
      toast({
        title: "Termin otkazan",
        description: "Vaš termin je uspješno otkazan.",
      });
    } catch (error) {
      toast({
        title: "Greška",
        description: "Došlo je do greške prilikom otkazivanja termina.",
        variant: "destructive",
      });
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusBadge = (status: string, appointmentDate: string) => {
    const appointmentDateTime = parseISO(`${appointmentDate}T${appointments.find(a => a.appointment_date === appointmentDate)?.appointment_time}`);
    const now = new Date();
    
    if (status === 'cancelled') {
      return <Badge variant="destructive">Otkazan</Badge>;
    }
    
    if (status === 'no-show') {
      return (
        <div className="flex items-center gap-2">
          <Badge variant="destructive" className="bg-red-600">Propušteno</Badge>
          <span className="text-xs text-red-600 font-medium">Niste se pojavili</span>
        </div>
      );
    }
    
    if (isBefore(appointmentDateTime, now)) {
      return <Badge variant="secondary">Završen</Badge>;
    }
    
    if (status === 'confirmed') {
      return <Badge variant="default" className="bg-green-500">Potvrđen</Badge>;
    }
    
    return <Badge variant="outline">Na čekanju</Badge>;
  };

  const canCancelAppointment = (appointmentDate: string, appointmentTime: string) => {
    const appointmentDateTime = parseISO(`${appointmentDate}T${appointmentTime}`);
    const now = new Date();
    const hoursUntilAppointment = (appointmentDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    return hoursUntilAppointment > 24; // Može otkazati samo ako je više od 24h unapred
  };

  const upcomingAppointments = appointments.filter(apt => {
    const appointmentDateTime = parseISO(`${apt.appointment_date}T${apt.appointment_time}`);
    return isAfter(appointmentDateTime, new Date()) && apt.status !== 'cancelled';
  });

  const pastAppointments = appointments.filter(apt => {
    const appointmentDateTime = parseISO(`${apt.appointment_date}T${apt.appointment_time}`);
    return isBefore(appointmentDateTime, new Date()) || apt.status === 'cancelled';
  });

  if (isLoading) {
    return (
      <>
        <BarbershopNav />
        <div className="min-h-screen flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Učitavanje podataka...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <BarbershopNav />
      <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5 pt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-4xl font-bold mb-2">Moj račun</h1>
              <p className="text-muted-foreground">Upravljajte svojim rezervacijama i podacima</p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* User Profile */}
              <div className="lg:col-span-1">
                {isEditingProfile ? (
                  <EditProfileForm 
                    onCancel={() => setIsEditingProfile(false)}
                    onSuccess={() => setIsEditingProfile(false)}
                  />
                ) : (
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                          <User className="h-5 w-5" />
                          Profil
                        </CardTitle>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setIsEditingProfile(true)}
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Uredi
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-16 w-16">
                          <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                            {user?.user_metadata?.name ? user.user_metadata.name.split(' ').map((n: string) => n[0]).join('') : user?.email?.[0].toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold text-lg">
                            {user?.user_metadata?.name || 'Korisnik'}
                          </h3>
                          <p className="text-sm text-muted-foreground">{user?.email}</p>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span>{user?.email}</span>
                        </div>
                        {user?.user_metadata?.phone && (
                          <div className="flex items-center gap-2 text-sm">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            <span>{user.user_metadata.phone}</span>
                          </div>
                        )}
                      </div>

                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => signOut()}
                      >
                        <X className="mr-2 h-4 w-4" />
                        Odjavi se
                      </Button>
                    </CardContent>
                  </Card>
                )}

                {/* Stats */}
                <Card className="mt-6">
                  <CardHeader>
                    <CardTitle className="text-lg">Statistike</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Ukupno termina</span>
                      <span className="font-semibold">{appointments.length}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Nadolazeći</span>
                      <span className="font-semibold text-primary">{upcomingAppointments.length}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Završeni</span>
                      <span className="font-semibold text-muted-foreground">{pastAppointments.length}</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Email Test - Only show in development */}
                {process.env.NODE_ENV === 'development' && (
                  <Card className="mt-6">
                    <CardHeader>
                      <CardTitle className="text-lg">Email Test</CardTitle>
                      <CardDescription>
                        Testiraj email funkcionalnost
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <EmailTestButton />
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Appointments */}
              <div className="lg:col-span-2 space-y-6">
                {/* Upcoming Appointments */}
                <div>
                  <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
                    <Calendar className="h-6 w-6" />
                    Nadolazeći termini
                  </h2>
                  
                  {upcomingAppointments.length === 0 ? (
                    <Card>
                      <CardContent className="py-8 text-center">
                        <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">Nemate nadolazećih termina</p>
                        <Button 
                          className="mt-4"
                          onClick={() => window.location.href = '/booking'}
                        >
                          Rezerviraj termin
                        </Button>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="space-y-4">
                      {upcomingAppointments.map((appointment) => (
                        <Card key={appointment.id} className="hover:shadow-lg transition-shadow">
                          <CardContent className="p-6">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 space-y-3">
                                <div className="flex items-center gap-3">
                                  <div className="p-2 bg-primary/10 rounded-lg">
                                    <Scissors className="h-5 w-5 text-primary" />
                                  </div>
                                  <div>
                                    <h3 className="font-semibold text-lg">
                                      {appointment.services?.name}
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                      {appointment.services?.description}
                                    </p>
                                  </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-4">
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2 text-sm">
                                      <Calendar className="h-4 w-4 text-muted-foreground" />
                                      <span>{format(parseISO(appointment.appointment_date), 'dd. MMMM yyyy', { locale: hr })}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                      <Clock className="h-4 w-4 text-muted-foreground" />
                                      <span>{appointment.appointment_time}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                      <span className="text-muted-foreground">Trajanje:</span>
                                      <span>{appointment.duration} min</span>
                                    </div>
                                  </div>

                                  <div className="space-y-2">
                                    {appointment.stylists && (
                                      <div className="flex items-center gap-2 text-sm">
                                        <User className="h-4 w-4 text-muted-foreground" />
                                        <span>{appointment.stylists.name}</span>
                                        {appointment.stylists.rating && (
                                          <div className="flex items-center gap-1">
                                            <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                                            <span className="text-xs">{appointment.stylists.rating}</span>
                                          </div>
                                        )}
                                      </div>
                                    )}
                                    <div className="flex items-center gap-2 text-sm">
                                      <span className="text-muted-foreground">Cijena:</span>
                                      <span className="font-semibold text-primary">€{appointment.price}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      {getStatusBadge(appointment.status, appointment.appointment_date)}
                                    </div>
                                  </div>
                                </div>

                                {appointment.notes && (
                                  <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                                    <p className="text-sm">
                                      <span className="font-medium">Napomene:</span> {appointment.notes}
                                    </p>
                                  </div>
                                )}
                              </div>

                              <div className="flex flex-col gap-2 ml-4">
                                {canCancelAppointment(appointment.appointment_date, appointment.appointment_time) && (
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <Button 
                                        variant="outline" 
                                        size="sm"
                                        className="text-destructive hover:text-destructive"
                                      >
                                        <Trash2 className="h-4 w-4 mr-1" />
                                        Otkaži
                                      </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>Otkaži termin</AlertDialogTitle>
                                        <AlertDialogDescription>
                                          Jeste li sigurni da želite otkazati ovaj termin? 
                                          Ova akcija se ne može poništiti.
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel>Odustani</AlertDialogCancel>
                                        <AlertDialogAction
                                          onClick={() => handleCancelAppointment(appointment.id)}
                                          disabled={cancellingId === appointment.id}
                                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                        >
                                          {cancellingId === appointment.id ? (
                                            <>
                                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                              Otkazivanje...
                                            </>
                                          ) : (
                                            'Otkaži termin'
                                          )}
                                        </AlertDialogAction>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                )}
                                
                                {!canCancelAppointment(appointment.appointment_date, appointment.appointment_time) && (
                                  <Alert>
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertDescription className="text-xs">
                                      Termin se može otkazati najkasnije 24h unapred
                                    </AlertDescription>
                                  </Alert>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>

                {/* Past Appointments */}
                {pastAppointments.length > 0 && (
                  <div>
                    <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
                      <CheckCircle className="h-6 w-6" />
                      Prošli termini
                    </h2>
                    
                    <div className="space-y-4">
                      {pastAppointments.slice(0, 5).map((appointment) => (
                        <Card key={appointment.id} className="opacity-75">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="p-2 bg-muted rounded-lg">
                                  <Scissors className="h-4 w-4 text-muted-foreground" />
                                </div>
                                <div>
                                  <h4 className="font-medium">{appointment.services?.name}</h4>
                                  <p className="text-sm text-muted-foreground">
                                    {format(parseISO(appointment.appointment_date), 'dd. MMM yyyy', { locale: hr })} u {appointment.appointment_time}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                {getStatusBadge(appointment.status, appointment.appointment_date)}
                                <span className="text-sm font-medium">€{appointment.price}</span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Account;
