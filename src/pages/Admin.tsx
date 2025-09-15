import { useState } from "react";
import Navbar from "@/components/Navbar";
import AdminCalendar from "@/components/AdminCalendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { services } from "@/data/services";
import { stylists } from "@/data/stylists";
import { BarChart3, Calendar, Users, DollarSign, TrendingUp, Clock } from "lucide-react";
import { useAppointments } from "@/hooks/useAppointments";

const Admin = () => {
  const { appointments, isLoading, updateAppointmentStatus, cancelAppointment } = useAppointments();

  const handleStatusChange = (id: string, status: any) => {
    if (status === 'cancelled') {
      cancelAppointment.mutate(id);
    } else {
      updateAppointmentStatus.mutate({ id, status });
    }
  };

  const formattedAppointments = appointments.map((apt: any) => ({
    id: apt.id,
    clientName: apt.client_name,
    clientEmail: apt.client_email,
    clientPhone: apt.client_phone,
    service: apt.service || services[0],
    stylist: apt.stylist || stylists[0],
    date: apt.appointment_date,
    time: apt.appointment_time,
    status: apt.status || 'pending',
    createdAt: apt.created_at,
    notes: apt.notes,
  }));

  const todayAppointments = formattedAppointments.filter(
    (apt: any) => apt.date === new Date().toISOString().split('T')[0]
  );
  
  const totalRevenue = formattedAppointments
    .filter((apt: any) => apt.status !== 'cancelled')
    .reduce((sum: number, apt: any) => sum + (apt.service?.price || 0), 0);

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-subtle">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Admin Panel
            </h1>
            <p className="text-muted-foreground">
              Upravljanje terminima i pregled poslovanja
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Današnji termini
                </CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{todayAppointments.length}</div>
                <p className="text-xs text-muted-foreground">
                  {todayAppointments.filter(a => a.status === 'confirmed').length} potvrđeno
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Ukupni prihod
                </CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">€{totalRevenue}</div>
                <p className="text-xs text-muted-foreground">
                  +12% od prošlog mjeseca
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Aktivni klijenti
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">248</div>
                <p className="text-xs text-muted-foreground">
                  +18 ovaj mjesec
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Prosječno vrijeme
                </CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">45 min</div>
                <p className="text-xs text-muted-foreground">
                  Po tretmanu
                </p>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="calendar" className="space-y-4">
            <TabsList>
              <TabsTrigger value="calendar">Kalendar</TabsTrigger>
              <TabsTrigger value="analytics">Analitika</TabsTrigger>
              <TabsTrigger value="services">Usluge</TabsTrigger>
              <TabsTrigger value="staff">Osoblje</TabsTrigger>
            </TabsList>

            <TabsContent value="calendar" className="space-y-4">
              {isLoading ? (
                <div className="text-center py-8">Učitavanje...</div>
              ) : (
                <AdminCalendar 
                  appointments={formattedAppointments}
                  onStatusChange={handleStatusChange}
                />
              )}
            </TabsContent>

            <TabsContent value="analytics" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Analitika poslovanja</CardTitle>
                  <CardDescription>
                    Pregled ključnih pokazatelja uspješnosti
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center bg-muted rounded-lg">
                    <div className="text-center">
                      <BarChart3 className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">
                        Grafovi će biti dostupni uskoro
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="services" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Upravljanje uslugama</CardTitle>
                  <CardDescription>
                    Dodavanje i uređivanje frizerskih usluga
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {services.slice(0, 5).map(service => (
                      <div key={service.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <p className="font-medium">{service.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {service.duration} min • €{service.price}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">Uredi</Button>
                          <Button variant="outline" size="sm">Ukloni</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="staff" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Upravljanje osobljem</CardTitle>
                  <CardDescription>
                    Pregled i upravljanje frizerima
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    {stylists.map(stylist => (
                      <Card key={stylist.id}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{stylist.name}</p>
                              <p className="text-sm text-muted-foreground">{stylist.title}</p>
                              <div className="flex items-center gap-1 mt-1">
                                <span className="text-yellow-500">★</span>
                                <span className="text-sm">{stylist.rating}</span>
                              </div>
                            </div>
                            <Button variant="outline" size="sm">
                              Uredi raspored
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
};

export default Admin;