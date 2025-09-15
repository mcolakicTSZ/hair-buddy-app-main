import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useClientNoShowHistory } from '@/hooks/useClientNoShowHistory';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  Scissors,
  Star,
  CheckCircle,
  XCircle,
  AlertCircle,
  Ban,
  Trash2,
  ChevronDown,
  ChevronRight,
  MapPin,
  Euro,
} from 'lucide-react';
import { format, parseISO, isToday, isTomorrow, isYesterday, addDays, subDays } from 'date-fns';
import { hr } from 'date-fns/locale';

// Komponenta za prikaz upozorenja o no-show istoriji
const NoShowWarning = ({ clientEmail, currentStatus }: { clientEmail: string; currentStatus: string }) => {
  const { hasNoShowHistory, isLoading } = useClientNoShowHistory(clientEmail);
  
  // Ne prikazuj upozorenje ako je trenutni termin već no-show
  if (isLoading || !hasNoShowHistory || currentStatus === 'no-show') return null;
  
  return (
    <div className="flex items-center gap-1 text-xs text-red-600 font-medium mt-1">
      <span className="text-red-500">⚠️</span>
      <span>Propuštao prošle termine</span>
    </div>
  );
};

interface Appointment {
  id: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  appointment_date: string;
  appointment_time: string;
  duration: number;
  price: number;
  status: string;
  notes?: string;
  service?: {
    id: string;
    name: string;
    description?: string;
    category: string;
  };
  stylist?: {
    id: string;
    name: string;
    title?: string;
    rating?: number;
    avatar_url?: string;
  };
}

interface AppointmentsByDateProps {
  appointments: Appointment[];
  onUpdateStatus: (id: string, status: string) => void;
  onDelete: (id: string) => void;
}

export const AppointmentsByDate: React.FC<AppointmentsByDateProps> = ({
  appointments,
  onUpdateStatus,
  onDelete,
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Group appointments by date
  const groupedAppointments = appointments.reduce((acc, appointment) => {
    const date = appointment.appointment_date;
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(appointment);
    return acc;
  }, {} as Record<string, Appointment[]>);

  // Sort dates
  const sortedDates = Object.keys(groupedAppointments).sort((a, b) => 
    new Date(a).getTime() - new Date(b).getTime()
  );

  // Automatically expand first 3 dates (including today)
  const firstThreeDates = sortedDates.slice(0, 3);
  
  // Initialize expanded dates with first 3 dates
  const [expandedDates, setExpandedDates] = useState<Set<string>>(new Set());

  // Auto-expand first 3 dates when appointments change
  useEffect(() => {
    if (firstThreeDates.length > 0) {
      setExpandedDates(new Set(firstThreeDates));
    }
  }, [firstThreeDates.join(',')]);

  // Filter appointments by status
  const filteredAppointments = appointments.filter(apt => 
    filterStatus === 'all' || apt.status === filterStatus
  );

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { color: string; icon: any; label: string }> = {
      pending: { color: "bg-yellow-500", icon: AlertCircle, label: "Čeka" },
      confirmed: { color: "bg-blue-500", icon: CheckCircle, label: "Potvrđeno" },
      completed: { color: "bg-green-500", icon: CheckCircle, label: "Završeno" },
      cancelled: { color: "bg-red-500", icon: XCircle, label: "Otkazano" },
      "no-show": { color: "bg-gray-500", icon: Ban, label: "No-show" },
    };

    const variant = variants[status] || variants.pending;
    const Icon = variant.icon;

    return (
      <Badge className={`${variant.color} text-white text-xs`}>
        <Icon className="h-3 w-3 mr-1" />
        {variant.label}
      </Badge>
    );
  };

  const getDateLabel = (dateString: string) => {
    const date = parseISO(dateString);
    
    if (isToday(date)) {
      return `Danas - ${format(date, 'dd. MMMM yyyy', { locale: hr })}`;
    } else if (isTomorrow(date)) {
      return `Sutra - ${format(date, 'dd. MMMM yyyy', { locale: hr })}`;
    } else if (isYesterday(date)) {
      return `Jučer - ${format(date, 'dd. MMMM yyyy', { locale: hr })}`;
    } else {
      return format(date, 'EEEE, dd. MMMM yyyy', { locale: hr });
    }
  };

  const toggleDateExpansion = (date: string) => {
    // Don't allow closing first 3 dates
    if (firstThreeDates.includes(date)) {
      return;
    }
    
    const newExpanded = new Set(expandedDates);
    if (newExpanded.has(date)) {
      newExpanded.delete(date);
    } else {
      newExpanded.add(date);
    }
    setExpandedDates(newExpanded);
  };

  const getDateStats = (appointments: Appointment[]) => {
    const total = appointments.length;
    const confirmed = appointments.filter(a => a.status === 'confirmed').length;
    const completed = appointments.filter(a => a.status === 'completed').length;
    const cancelled = appointments.filter(a => a.status === 'cancelled').length;
    const revenue = appointments
      .filter(a => a.status === 'completed')
      .reduce((sum, a) => sum + a.price, 0);

    return { total, confirmed, completed, cancelled, revenue };
  };

  return (
    <div className="space-y-4">
      {/* Filter */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div>
            <h3 className="text-lg font-semibold">Rezervacije po datumu</h3>
            <p className="text-xs text-muted-foreground">
              Prva 3 dana su uvijek otvorena za brži pristup
            </p>
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Sve</SelectItem>
              <SelectItem value="pending">Čeka</SelectItem>
              <SelectItem value="confirmed">Potvrđeno</SelectItem>
              <SelectItem value="completed">Završeno</SelectItem>
              <SelectItem value="cancelled">Otkazano</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="text-sm text-muted-foreground">
          Ukupno: {filteredAppointments.length} rezervacija
        </div>
      </div>

      {/* Appointments by Date */}
      <div className="space-y-4">
        {sortedDates.map((date) => {
          const dateAppointments = groupedAppointments[date].filter(apt => 
            filterStatus === 'all' || apt.status === filterStatus
          );
          
          if (dateAppointments.length === 0) return null;

          const isExpanded = firstThreeDates.includes(date) || expandedDates.has(date);
          const stats = getDateStats(dateAppointments);

          return (
            <Card key={date} className="overflow-hidden">
              <CardHeader 
                className={`transition-colors ${
                  firstThreeDates.includes(date) 
                    ? "bg-primary/5 border-l-4 border-l-primary" 
                    : "cursor-pointer hover:bg-muted/50"
                }`}
                onClick={() => !firstThreeDates.includes(date) && toggleDateExpansion(date)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {firstThreeDates.includes(date) ? (
                      <div className="flex items-center gap-2">
                        <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center">
                          <div className="h-2 w-2 rounded-full bg-primary"></div>
                        </div>
                        <span className="text-xs text-primary font-medium">UVJEK OTVORENO</span>
                      </div>
                    ) : isExpanded ? (
                      <ChevronDown className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    )}
                    <div className="flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-primary" />
                      <CardTitle className="text-lg">
                        {getDateLabel(date)}
                      </CardTitle>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Badge variant="outline">{stats.total} termina</Badge>
                      {stats.confirmed > 0 && (
                        <Badge variant="default" className="bg-blue-500">
                          {stats.confirmed} potvrđeno
                        </Badge>
                      )}
                      {stats.completed > 0 && (
                        <Badge variant="default" className="bg-green-500">
                          {stats.completed} završeno
                        </Badge>
                      )}
                      {stats.revenue > 0 && (
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                          <Euro className="h-3 w-3 mr-1" />
                          {stats.revenue.toFixed(2)}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>

              {isExpanded && (
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    {dateAppointments
                      .sort((a, b) => a.appointment_time.localeCompare(b.appointment_time))
                      .map((appointment) => (
                        <div
                          key={appointment.id}
                          className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/30 transition-colors"
                        >
                          <div className="flex items-center gap-4 flex-1">
                            {/* Time */}
                            <div className="flex items-center gap-2 min-w-[80px]">
                              <Clock className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium">{appointment.appointment_time}</span>
                            </div>

                            {/* Client Info */}
                            <div className="flex items-center gap-3 flex-1">
                              <Avatar className="h-10 w-10">
                                <AvatarFallback className="bg-primary text-primary-foreground">
                                  {appointment.client_name.split(' ').map(n => n[0]).join('')}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <div className="font-medium">{appointment.client_name}</div>
                                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                  <div className="flex items-center gap-1">
                                    <Mail className="h-3 w-3" />
                                    {appointment.client_email}
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Phone className="h-3 w-3" />
                                    {appointment.client_phone}
                                  </div>
                                </div>
                                <NoShowWarning 
                                  clientEmail={appointment.client_email} 
                                  currentStatus={appointment.status}
                                />
                              </div>
                            </div>

                            {/* Service & Stylist */}
                            <div className="flex items-center gap-4 flex-1">
                              <div className="flex items-center gap-2">
                                <Scissors className="h-4 w-4 text-muted-foreground" />
                                <div>
                                  <div className="font-medium text-sm">{appointment.service?.name}</div>
                                  <div className="text-xs text-muted-foreground">
                                    {appointment.duration} min • €{appointment.price}
                                  </div>
                                </div>
                              </div>
                              
                              {appointment.stylist && (
                                <div className="flex items-center gap-2">
                                  <User className="h-4 w-4 text-muted-foreground" />
                                  <div>
                                    <div className="font-medium text-sm">{appointment.stylist.name}</div>
                                    {appointment.stylist.rating && (
                                      <div className="flex items-center gap-1">
                                        <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                                        <span className="text-xs">{appointment.stylist.rating}</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Status & Actions */}
                            <div className="flex items-center gap-3">
                              {getStatusBadge(appointment.status)}
                              
                              <Select
                                value={appointment.status}
                                onValueChange={(value) => onUpdateStatus(appointment.id, value)}
                              >
                                <SelectTrigger className="h-8 w-32">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Čeka</SelectItem>
                                  <SelectItem value="confirmed">Potvrđeno</SelectItem>
                                  <SelectItem value="completed">Završeno</SelectItem>
                                  <SelectItem value="cancelled">Otkazano</SelectItem>
                                  <SelectItem value="no-show">No-show</SelectItem>
                                </SelectContent>
                              </Select>

                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Obriši rezervaciju?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Ova akcija će trajno obrisati rezervaciju za {appointment.client_name}.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Odustani</AlertDialogCancel>
                                    <AlertDialogAction 
                                      onClick={() => onDelete(appointment.id)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      Obriši
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>

      {sortedDates.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Nema rezervacija</h3>
            <p className="text-muted-foreground">
              {filterStatus === 'all' 
                ? 'Nema rezervacija za prikaz.' 
                : `Nema rezervacija sa statusom "${filterStatus}".`
              }
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
