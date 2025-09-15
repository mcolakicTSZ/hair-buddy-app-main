import BarbershopNav from "@/components/BarbershopNav";
import BarbershopHero from "@/components/BarbershopHero";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { 
  Star, 
  Scissors, 
  Award, 
  Users, 
  ChevronRight,
  MapPin,
  Phone,
  Mail,
  Instagram,
  Facebook
} from "lucide-react";
import { useServices } from "@/hooks/useServices";
import { useStylists } from "@/hooks/useStylists";

const Index = () => {
  const navigate = useNavigate();
  const { data: services = [] } = useServices();
  const { data: stylists = [] } = useStylists();

  const stats = [
    { label: "Godina iskustva", value: "15+", icon: Award },
    { label: "Zadovoljnih klijenata", value: "5000+", icon: Users },
    { label: "Prosječna ocjena", value: "5.0", icon: Star },
    { label: "Stručnih barbera", value: "4", icon: Scissors },
  ];

  const popularServices = services.filter(s => s.popular).slice(0, 3);

  return (
    <>
      <BarbershopNav />
      <BarbershopHero />
      
      {/* About Section */}
      <section className="py-20 bg-card relative">
        <div className="absolute inset-0 opacity-30 mix-blend-overlay"
          style={{ backgroundImage: 'var(--texture-noise)' }} 
        />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-5xl md:text-6xl font-bebas text-foreground mb-6">
              TRADICIJA SUSREĆE MODERNOST
            </h2>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              Dobrodošli u THE BARBER - premium barbershop gdje svaki detalj ima značenje. 
              Naši majstori kombiniraju tradicionalne tehnike sa modernim trendovima 
              kako bi vam pružili savršen izgled koji odražava vašu osobnost.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12">
              {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <div key={index} className="text-center">
                    <div className="w-16 h-16 bg-gradient-gold rounded-full flex items-center justify-center mx-auto mb-3">
                      <Icon className="h-8 w-8 text-background" />
                    </div>
                    <div className="text-3xl font-bebas text-primary mb-1">{stat.value}</div>
                    <div className="text-sm text-muted-foreground uppercase tracking-wider">
                      {stat.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Popular Services */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-5xl md:text-6xl font-bebas text-foreground mb-4">
              POPULARNE USLUGE
            </h2>
            <p className="text-lg text-muted-foreground">
              Otkrijte naše najtraženije tretmane
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {popularServices.map((service) => (
              <Card key={service.id} className="group hover:shadow-gold transition-all duration-300 border-border/50 overflow-hidden">
                <div className="h-1 bg-gradient-gold" />
                <CardHeader>
                  <CardTitle className="text-2xl font-bebas text-foreground group-hover:text-primary transition-colors">
                    {service.name}
                  </CardTitle>
                  <p className="text-muted-foreground">{service.description}</p>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Scissors className="h-4 w-4" />
                      <span>{service.duration} min</span>
                    </div>
                    <div className="text-2xl font-bebas text-primary">
                      €{service.price}
                    </div>
                  </div>
                  <Button 
                    className="w-full bg-gradient-gold text-background hover:shadow-gold transition-all duration-300"
                    onClick={() => navigate(`/booking?service=${service.id}`)}
                  >
                    REZERVIRAJ
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="text-center mt-10">
            <Button 
              size="lg"
              variant="outline"
              className="border-primary/50 hover:bg-primary/10"
              onClick={() => navigate('/services')}
            >
              SVE USLUGE
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Our Team */}
      <section className="py-20 bg-card relative">
        <div className="absolute inset-0 opacity-30 mix-blend-overlay"
          style={{ backgroundImage: 'var(--texture-noise)' }} 
        />
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-12">
            <h2 className="text-5xl md:text-6xl font-bebas text-foreground mb-4">
              NAŠI MAJSTORI
            </h2>
            <p className="text-lg text-muted-foreground">
              Upoznajte tim profesionalaca koji će se pobrinuti za vaš savršen izgled
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {stylists.map((stylist) => (
              <Card key={stylist.id} className="group hover:shadow-gold transition-all duration-300 text-center">
                <CardContent className="pt-6">
                  <div className="w-32 h-32 bg-gradient-gold rounded-full mx-auto mb-4 flex items-center justify-center">
                    <Scissors className="h-16 w-16 text-background transform -rotate-45" />
                  </div>
                  <h3 className="text-2xl font-bebas text-foreground mb-1">
                    {stylist.name}
                  </h3>
                  <p className="text-primary mb-3">{stylist.title}</p>
                  <div className="flex items-center justify-center gap-1 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        className={`h-4 w-4 ${i < Math.floor(stylist.rating) ? 'fill-primary text-primary' : 'text-muted'}`} 
                      />
                    ))}
                    <span className="text-sm text-muted-foreground ml-1">({stylist.rating})</span>
                  </div>
                  <div className="flex flex-wrap gap-1 justify-center">
                    {stylist.specialties.slice(0, 2).map((specialty, idx) => (
                      <span key={idx} className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                        {specialty}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & Location */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12">
            <div>
              <h2 className="text-5xl font-bebas text-foreground mb-6">
                PRONAĐITE NAS
              </h2>
              <div className="space-y-4 mb-8">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-primary mt-1" />
                  <div>
                    <p className="font-medium text-foreground">Adresa</p>
                    <p className="text-muted-foreground">Ilica 1, 10000 Zagreb</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-primary mt-1" />
                  <div>
                    <p className="font-medium text-foreground">Telefon</p>
                    <p className="text-muted-foreground">+385 91 234 5678</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-primary mt-1" />
                  <div>
                    <p className="font-medium text-foreground">Email</p>
                    <p className="text-muted-foreground">info@thebarber.hr</p>
                  </div>
                </div>
              </div>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center hover:bg-primary hover:text-background transition-colors">
                  <Instagram className="h-5 w-5" />
                </a>
                <a href="#" className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center hover:bg-primary hover:text-background transition-colors">
                  <Facebook className="h-5 w-5" />
                </a>
              </div>
            </div>
            
            <div className="bg-card rounded-lg p-8 border border-border/50">
              <h3 className="text-3xl font-bebas text-foreground mb-6">
                REZERVIRAJTE ONLINE
              </h3>
              <p className="text-muted-foreground mb-6">
                Izbjegnite čekanje i osigurajte svoj termin online. 
                Brzo, jednostavno i sigurno.
              </p>
              <Button 
                size="lg"
                className="w-full bg-gradient-gold text-background hover:shadow-gold transition-all duration-300"
                onClick={() => navigate('/booking')}
              >
                REZERVIRAJ SADA
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Index;