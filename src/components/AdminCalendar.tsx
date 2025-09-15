import { useState, useEffect } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { hr } from "date-fns/locale";
import { Appointment } from "@/types/booking";
import { Clock, User, Phone, Mail, CheckCircle, XCircle } from "lucide-react";

interface AdminCalendarProps {
  appointments: Appointment[];
  onStatusChange: (id: string, status: Appointment['status']) => void;
}

const AdminCalendar = ({ appointments, onStatusChange }: AdminCalendarProps) => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [filteredAppointments, setFilteredAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const filtered = appointments.filter(apt => apt.date === dateStr);
    setFilteredAppointments(filtered.sort((a, b) => a.time.localeCompare(b.time)));
  }, [selectedDate, appointments]);

  const getStatusColor = (status: Appointment['status']) => {
    switch(status) {
      case 'confirmed': return 'bg-green-500';
      case 'pending': return 'bg-yellow-500';
      case 'completed': return 'bg-blue-500';
      case 'cancelled': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: Appointment['status']) => {
    switch(status) {
      case 'confirmed': return 'Potvrđeno';
      case 'pending': return 'Na čekanju';
      case 'completed': return 'Završeno';
      case 'cancelled': return 'Otkazano';
      default: return status;
    }
  };

  return (
    <div className="grid md:grid-cols-3 gap-6">
      <Card className="md:col-span-1">
        <CardHeader>
          <CardTitle>Kalendar</CardTitle>
        </CardHeader>
        <CardContent>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={(date) => date && setSelectedDate(date)}
            locale={hr}
            className="rounded-md border"
            modifiers={{
              hasAppointments: appointments.map(apt => new Date(apt.date))
            }}
            modifiersStyles={{
              hasAppointments: { fontWeight: 'bold', textDecoration: 'underline' }
            }}
          />
        </CardContent>
      </Card>

      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>
            Termini za {format(selectedDate, "d. MMMM yyyy.", { locale: hr })}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredAppointments.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              Nema rezervacija za ovaj datum
            </p>
          ) : (
            <div className="space-y-4">
              {filteredAppointments.map((appointment) => (
                <Card key={appointment.id} className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="font-semibold">{appointment.time}</span>
                        <Badge className={getStatusColor(appointment.status)}>
                          {getStatusText(appointment.status)}
                        </Badge>
                      </div>
                      
                      <div className="space-y-1">
                        <p className="font-medium">{appointment.service.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Frizer: {appointment.stylist.name}
                        </p>
                      </div>

                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-2">
                          <User className="h-3 w-3" />
                          <span>{appointment.clientName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="h-3 w-3" />
                          <span>{appointment.clientPhone}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Mail className="h-3 w-3" />
                          <span>{appointment.clientEmail}</span>
                        </div>
                      </div>

                      {appointment.notes && (
                        <p className="text-sm text-muted-foreground italic">
                          Napomena: {appointment.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex gap-2">
                      {appointment.status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onStatusChange(appointment.id, 'confirmed')}
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onStatusChange(appointment.id, 'cancelled')}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                      {appointment.status === 'confirmed' && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onStatusChange(appointment.id, 'completed')}
                          >
                            Završi
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => onStatusChange(appointment.id, 'cancelled')}
                          >
                            Otkaži
                          </Button>
                        </>
                      )}
                      {appointment.status === 'completed' && (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => onStatusChange(appointment.id, 'cancelled')}
                        >
                          Otkaži
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminCalendar;