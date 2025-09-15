import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
} from "@/components/ui/alert-dialog";
import {
  Calendar,
  Clock,
  DollarSign,
  Edit,
  Plus,
  Settings,
  Trash2,
  Users,
  Package,
  CalendarDays,
  TrendingUp,
  Search,
  Filter,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle,
  Mail,
  Phone,
  User,
  Star,
  BarChart3,
  Activity,
  FileText,
  Download,
  Ban,
  Eye,
  Loader2
} from "lucide-react";
import { format } from "date-fns";
import { hr } from "date-fns/locale";
import Navbar from "@/components/Navbar";
import { AppointmentsByDate } from "@/components/AppointmentsByDate";

const AdminPanel = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [stylists, setStylists] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [stats, setStats] = useState({
    totalAppointments: 0,
    todayAppointments: 0,
    totalRevenue: 0,
    activeClients: 0,
  });

  // Fetch all data
  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch appointments with related data
      const { data: appointmentsData } = await supabase
        .from("appointments")
        .select(`
          *,
          service:services(*),
          stylist:stylists(*)
        `)
        .order("appointment_date", { ascending: false });

      // Fetch services
      const { data: servicesData } = await supabase
        .from("services")
        .select("*")
        .order("category", { ascending: true });

      // Fetch stylists
      const { data: stylistsData } = await supabase
        .from("stylists")
        .select("*")
        .order("name", { ascending: true });

      setAppointments(appointmentsData || []);
      setServices(servicesData || []);
      setStylists(stylistsData || []);

      // Calculate stats
      const today = new Date().toISOString().split("T")[0];
      const todayAppts = appointmentsData?.filter(
        (a) => a.appointment_date === today
      );
      const totalRev = appointmentsData?.reduce(
        (sum, a) => sum + parseFloat(a.price?.toString() || "0"),
        0
      );
      const uniqueClients = new Set(appointmentsData?.map((a) => a.client_email));

      setStats({
        totalAppointments: appointmentsData?.length || 0,
        todayAppointments: todayAppts?.length || 0,
        totalRevenue: totalRev || 0,
        activeClients: uniqueClients.size,
      });
    } catch (error) {
      console.error("Error fetching data:", error);
      toast({
        title: "Greška",
        description: "Neuspješno učitavanje podataka",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Update appointment status
  const updateAppointmentStatus = async (id: string, status: string) => {
    try {
      // First get appointment details for email
      const { data: appointment, error: fetchError } = await supabase
        .from("appointments")
        .select(`
          *,
          service:services(*),
          stylist:stylists(*)
        `)
        .eq("id", id)
        .single();

      if (fetchError) throw fetchError;

      // Update appointment status
      const { error } = await supabase
        .from("appointments")
        .update({ status })
        .eq("id", id);

      if (error) throw error;

      // Send no-show email if status is changed to no-show
      if (status === 'no-show') {
        try {
          const emailData = {
            type: "no-show",
            clientName: appointment.client_name,
            clientEmail: appointment.client_email,
            serviceName: appointment.service?.name || "Usluga",
            stylistName: appointment.stylist?.name || "Bilo koji slobodni frizer",
            appointmentDate: format(new Date(appointment.appointment_date), "EEEE, d. MMMM yyyy.", { locale: hr }),
            appointmentTime: appointment.appointment_time,
            price: appointment.price,
            notes: appointment.notes
          };

          const response = await supabase.functions.invoke("send-appointment-email", {
            body: emailData
          });

          if (response.error) {
            console.error("Failed to send no-show email:", response.error);
          } else {
            console.log("No-show email sent successfully");
          }
        } catch (emailError) {
          console.error("Error sending no-show email:", emailError);
          // Don't fail the status update if email fails
        }
      }

      toast({
        title: "Uspješno",
        description: status === 'no-show' ? "Status ažuriran i email poslat" : "Status termina je ažuriran",
      });
      fetchData();
    } catch (error) {
      toast({
        title: "Greška",
        description: "Neuspješno ažuriranje statusa",
        variant: "destructive",
      });
    }
  };

  // Delete appointment
  const deleteAppointment = async (id: string) => {
    try {
      await supabase.from("appointments").delete().eq("id", id);
      toast({
        title: "Uspješno",
        description: "Termin je obrisan",
      });
      fetchData();
    } catch (error) {
      toast({
        title: "Greška",
        description: "Neuspješno brisanje termina",
        variant: "destructive",
      });
    }
  };

  // Delete all appointments
  const deleteAllAppointments = async () => {
    try {
      // Get all appointment IDs first
      const { data: appointments } = await supabase
        .from("appointments")
        .select("id");
      
      if (appointments && appointments.length > 0) {
        const ids = appointments.map(apt => apt.id);
        
        const { error } = await supabase
          .from("appointments")
          .delete()
          .in("id", ids);
        
        if (error) throw error;
        
        toast({
          title: "Uspješno",
          description: `Obrisano ${ids.length} termina`,
        });
        fetchData();
      } else {
        toast({
          title: "Info",
          description: "Nema termina za brisanje",
        });
      }
    } catch (error) {
      toast({
        title: "Greška",
        description: "Neuspješno brisanje svih termina",
        variant: "destructive",
      });
    }
  };

  // Send reminders
  const sendReminders = async () => {
    try {
      const response = await supabase.functions.invoke("send-reminders", {
        body: {}
      });

      if (response.error) {
        throw response.error;
      }

      const result = response.data;
      toast({
        title: "Podsjetnici poslani",
        description: `24h: ${result.details["24h_podsjetnici"]}, 12h: ${result.details["12h_podsjetnici"]}`,
      });
    } catch (error) {
      toast({
        title: "Greška",
        description: "Neuspješno slanje podsjetnika",
        variant: "destructive",
      });
    }
  };

  // Auto complete appointments
  const autoCompleteAppointments = async () => {
    try {
      const response = await supabase.functions.invoke("auto-complete-appointments", {
        body: {}
      });

      if (response.error) {
        throw response.error;
      }

      const result = response.data;
      toast({
        title: "Automatsko završavanje završeno",
        description: `Završeno: ${result.details.auto_completed}, Email zahvale: ${result.details.emails_sent}`,
      });
      fetchData(); // Refresh data
    } catch (error) {
      toast({
        title: "Greška",
        description: "Neuspješno automatsko završavanje",
        variant: "destructive",
      });
    }
  };

  // Add/Edit Service
  const [serviceDialog, setServiceDialog] = useState(false);
  const [currentService, setCurrentService] = useState<any>(null);

  const saveService = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    
    const serviceData = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      duration: parseInt(formData.get("duration") as string),
      price: parseFloat(formData.get("price") as string),
      category: formData.get("category") as string,
      popular: formData.get("popular") === "on",
      active: formData.get("active") === "on",
    };

    try {
      if (currentService) {
        await supabase
          .from("services")
          .update(serviceData)
          .eq("id", currentService.id);
      } else {
        await supabase.from("services").insert(serviceData);
      }
      
      toast({
        title: "Uspješno",
        description: currentService ? "Usluga je ažurirana" : "Usluga je dodana",
      });
      
      setServiceDialog(false);
      setCurrentService(null);
      fetchData();
    } catch (error) {
      toast({
        title: "Greška",
        description: "Neuspješno spremanje usluge",
        variant: "destructive",
      });
    }
  };

  // Delete Service
  const deleteService = async (id: string) => {
    try {
      await supabase.from("services").delete().eq("id", id);
      toast({
        title: "Uspješno",
        description: "Usluga je obrisana",
      });
      fetchData();
    } catch (error) {
      toast({
        title: "Greška",
        description: "Neuspješno brisanje usluge",
        variant: "destructive",
      });
    }
  };

  // Add/Edit Stylist
  const [stylistDialog, setStylistDialog] = useState(false);
  const [currentStylist, setCurrentStylist] = useState<any>(null);

  const saveStylist = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    
    const stylistData = {
      name: formData.get("name") as string,
      title: formData.get("title") as string,
      rating: parseFloat(formData.get("rating") as string),
      specialties: (formData.get("specialties") as string).split(",").map(s => s.trim()),
      active: formData.get("active") === "on",
    };

    try {
      if (currentStylist) {
        await supabase
          .from("stylists")
          .update(stylistData)
          .eq("id", currentStylist.id);
      } else {
        await supabase.from("stylists").insert(stylistData);
      }
      
      toast({
        title: "Uspješno",
        description: currentStylist ? "Frizer je ažuriran" : "Frizer je dodan",
      });
      
      setStylistDialog(false);
      setCurrentStylist(null);
      fetchData();
    } catch (error) {
      toast({
        title: "Greška",
        description: "Neuspješno spremanje frizera",
        variant: "destructive",
      });
    }
  };

  // Delete Stylist
  const deleteStylist = async (id: string) => {
    try {
      await supabase.from("stylists").delete().eq("id", id);
      toast({
        title: "Uspješno",
        description: "Frizer je obrisan",
      });
      fetchData();
    } catch (error) {
      toast({
        title: "Greška",
        description: "Neuspješno brisanje frizera",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      pending: { color: "bg-yellow-500", icon: AlertCircle },
      confirmed: { color: "bg-blue-500", icon: CheckCircle },
      completed: { color: "bg-green-500", icon: CheckCircle },
      cancelled: { color: "bg-red-500", icon: XCircle },
      "no-show": { color: "bg-gray-500", icon: Ban },
    };

    const variant = variants[status] || variants.pending;
    const Icon = variant.icon;

    return (
      <Badge className={`${variant.color} text-white`}>
        <Icon className="h-3 w-3 mr-1" />
        {status}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">Admin Panel</h1>
            <p className="text-muted-foreground">Upravljanje salonom i rezervacijama</p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="dashboard">
                <BarChart3 className="h-4 w-4 mr-2" />
                Dashboard
              </TabsTrigger>
              <TabsTrigger value="appointments">
                <CalendarDays className="h-4 w-4 mr-2" />
                Rezervacije
              </TabsTrigger>
              <TabsTrigger value="services">
                <Package className="h-4 w-4 mr-2" />
                Usluge
              </TabsTrigger>
              <TabsTrigger value="stylists">
                <Users className="h-4 w-4 mr-2" />
                Frizeri
              </TabsTrigger>
              <TabsTrigger value="settings">
                <Settings className="h-4 w-4 mr-2" />
                Postavke
              </TabsTrigger>
            </TabsList>

            {/* Dashboard Tab */}
            <TabsContent value="dashboard" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Ukupno Rezervacija
                    </CardTitle>
                    <CalendarDays className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.totalAppointments}</div>
                    <p className="text-xs text-muted-foreground">
                      Sve rezervacije do sada
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Današnje Rezervacije
                    </CardTitle>
                    <Activity className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.todayAppointments}</div>
                    <p className="text-xs text-muted-foreground">
                      Rezervacije za danas
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Ukupni Prihod
                    </CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">€{stats.totalRevenue.toFixed(2)}</div>
                    <p className="text-xs text-muted-foreground">
                      Ukupni prihod svih rezervacija
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Aktivni Klijenti
                    </CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.activeClients}</div>
                    <p className="text-xs text-muted-foreground">
                      Jedinstveni klijenti
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Najnovije Rezervacije</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Klijent</TableHead>
                        <TableHead>Usluga</TableHead>
                        <TableHead>Frizer</TableHead>
                        <TableHead>Datum & Vrijeme</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {appointments.slice(0, 5).map((apt) => (
                        <TableRow key={apt.id}>
                          <TableCell>{apt.client_name}</TableCell>
                          <TableCell>{apt.service?.name}</TableCell>
                          <TableCell>{apt.stylist?.name || "Bilo koji"}</TableCell>
                          <TableCell>
                            {format(new Date(apt.appointment_date), "dd.MM.yyyy")} u {apt.appointment_time}
                          </TableCell>
                          <TableCell>{getStatusBadge(apt.status)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Appointments Tab */}
            <TabsContent value="appointments" className="space-y-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold">Rezervacije</h2>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={sendReminders}
                  >
                    <Clock className="h-4 w-4 mr-2" />
                    Pošalji podsjetnike
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={autoCompleteAppointments}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Auto-završi termine
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Obriši sve termine
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Obriši sve termine?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Ova akcija će trajno obrisati SVE termine iz baze podataka. 
                          Ova akcija se ne može poništiti.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Odustani</AlertDialogCancel>
                        <AlertDialogAction 
                          onClick={deleteAllAppointments}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Obriši sve termine
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
              
              <AppointmentsByDate
                appointments={appointments}
                onUpdateStatus={updateAppointmentStatus}
                onDelete={deleteAppointment}
              />
            </TabsContent>

            {/* Services Tab */}
            <TabsContent value="services" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>Upravljanje Uslugama</CardTitle>
                    <Dialog open={serviceDialog} onOpenChange={setServiceDialog}>
                      <DialogTrigger asChild>
                        <Button onClick={() => setCurrentService(null)}>
                          <Plus className="h-4 w-4 mr-2" />
                          Dodaj Uslugu
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <form onSubmit={saveService}>
                          <DialogHeader>
                            <DialogTitle>
                              {currentService ? "Uredi Uslugu" : "Nova Usluga"}
                            </DialogTitle>
                          </DialogHeader>
                          <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                              <Label htmlFor="name">Naziv</Label>
                              <Input
                                id="name"
                                name="name"
                                defaultValue={currentService?.name}
                                required
                              />
                            </div>
                            <div className="grid gap-2">
                              <Label htmlFor="description">Opis</Label>
                              <Textarea
                                id="description"
                                name="description"
                                defaultValue={currentService?.description}
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="grid gap-2">
                                <Label htmlFor="duration">Trajanje (min)</Label>
                                <Input
                                  id="duration"
                                  name="duration"
                                  type="number"
                                  defaultValue={currentService?.duration}
                                  required
                                />
                              </div>
                              <div className="grid gap-2">
                                <Label htmlFor="price">Cijena (€)</Label>
                                <Input
                                  id="price"
                                  name="price"
                                  type="number"
                                  step="0.01"
                                  defaultValue={currentService?.price}
                                  required
                                />
                              </div>
                            </div>
                            <div className="grid gap-2">
                              <Label htmlFor="category">Kategorija</Label>
                              <Input
                                id="category"
                                name="category"
                                defaultValue={currentService?.category}
                              />
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="flex items-center gap-2">
                                <Switch
                                  id="popular"
                                  name="popular"
                                  defaultChecked={currentService?.popular}
                                />
                                <Label htmlFor="popular">Popularno</Label>
                              </div>
                              <div className="flex items-center gap-2">
                                <Switch
                                  id="active"
                                  name="is_active"
                                  defaultChecked={currentService?.is_active ?? true}
                                />
                                <Label htmlFor="active">Aktivno</Label>
                              </div>
                            </div>
                          </div>
                          <DialogFooter>
                            <Button type="submit">Spremi</Button>
                          </DialogFooter>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Naziv</TableHead>
                        <TableHead>Opis</TableHead>
                        <TableHead>Kategorija</TableHead>
                        <TableHead>Trajanje</TableHead>
                        <TableHead>Cijena</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Akcije</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {services.map((service) => (
                        <TableRow key={service.id}>
                          <TableCell className="font-medium">
                            {service.name}
                            {service.popular && (
                              <Badge className="ml-2" variant="secondary">
                                Popularno
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="max-w-xs truncate">
                            {service.description}
                          </TableCell>
                          <TableCell>{service.category}</TableCell>
                          <TableCell>{service.duration} min</TableCell>
                          <TableCell>€{service.price}</TableCell>
                          <TableCell>
                            <Badge variant={service.active ? "default" : "secondary"}>
                              {service.active ? "Aktivno" : "Neaktivno"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setCurrentService(service);
                                  setServiceDialog(true);
                                }}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Jeste li sigurni?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Ova akcija će trajno obrisati uslugu.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Odustani</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => deleteService(service.id)}>
                                      Obriši
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Stylists Tab */}
            <TabsContent value="stylists" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>Upravljanje Frizerima</CardTitle>
                    <Dialog open={stylistDialog} onOpenChange={setStylistDialog}>
                      <DialogTrigger asChild>
                        <Button onClick={() => setCurrentStylist(null)}>
                          <Plus className="h-4 w-4 mr-2" />
                          Dodaj Frizera
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <form onSubmit={saveStylist}>
                          <DialogHeader>
                            <DialogTitle>
                              {currentStylist ? "Uredi Frizera" : "Novi Frizer"}
                            </DialogTitle>
                          </DialogHeader>
                          <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                              <Label htmlFor="name">Ime i Prezime</Label>
                              <Input
                                id="name"
                                name="name"
                                defaultValue={currentStylist?.name}
                                required
                              />
                            </div>
                            <div className="grid gap-2">
                              <Label htmlFor="title">Titula</Label>
                              <Input
                                id="title"
                                name="title"
                                defaultValue={currentStylist?.title}
                                required
                              />
                            </div>
                            <div className="grid gap-2">
                              <Label htmlFor="rating">Ocjena (1-5)</Label>
                              <Input
                                id="rating"
                                name="rating"
                                type="number"
                                min="1"
                                max="5"
                                step="0.1"
                                defaultValue={currentStylist?.rating || "4.5"}
                              />
                            </div>
                            <div className="grid gap-2">
                              <Label htmlFor="specialties">
                                Specijalnosti (odvojeno zarezom)
                              </Label>
                              <Input
                                id="specialties"
                                name="specialties"
                                defaultValue={currentStylist?.specialties?.join(", ")}
                                placeholder="Šišanje, Bojenje, Balayage"
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <Switch
                                id="active"
                                name="is_active"
                                defaultChecked={currentStylist?.is_active ?? true}
                              />
                              <Label htmlFor="active">Aktivan</Label>
                            </div>
                          </div>
                          <DialogFooter>
                            <Button type="submit">Spremi</Button>
                          </DialogFooter>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Ime</TableHead>
                        <TableHead>Titula</TableHead>
                        <TableHead>Ocjena</TableHead>
                        <TableHead>Specijalnosti</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Akcije</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stylists.map((stylist) => (
                        <TableRow key={stylist.id}>
                          <TableCell className="font-medium">{stylist.name}</TableCell>
                          <TableCell>{stylist.title}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                              {stylist.rating}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1 flex-wrap">
                              {stylist.specialties?.map((spec: string, i: number) => (
                                <Badge key={i} variant="outline">
                                  {spec}
                                </Badge>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={stylist.active ? "default" : "secondary"}>
                              {stylist.active ? "Aktivan" : "Neaktivan"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setCurrentStylist(stylist);
                                  setStylistDialog(true);
                                }}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Jeste li sigurni?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Ova akcija će trajno obrisati frizera.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Odustani</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => deleteStylist(stylist.id)}>
                                      Obriši
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Postavke Salona</CardTitle>
                  <CardDescription>
                    Upravljanje općim postavkama salona
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>Naziv Salona</Label>
                    <Input defaultValue="Studio Glamour" />
                  </div>
                  <div className="space-y-2">
                    <Label>Adresa</Label>
                    <Input defaultValue="Ilica 123, 10000 Zagreb" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Telefon</Label>
                      <Input defaultValue="+385 1 234 5678" />
                    </div>
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input defaultValue="info@studioglamour.hr" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Radno Vrijeme</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-sm">Početak</Label>
                        <Input type="time" defaultValue="08:00" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-sm">Kraj</Label>
                        <Input type="time" defaultValue="20:00" />
                      </div>
                    </div>
                  </div>
                  <Button>Spremi Postavke</Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
};

export default AdminPanel;