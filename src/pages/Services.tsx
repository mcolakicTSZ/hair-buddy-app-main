import BarbershopNav from "@/components/BarbershopNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { Clock, Scissors, ChevronRight } from "lucide-react";
import { useServices } from "@/hooks/useServices";
import { useState } from "react";

const Services = () => {
  const navigate = useNavigate();
  const { data: services = [] } = useServices();
  const [selectedCategory, setSelectedCategory] = useState<string>("Sve");

  const categories = ["Sve", ...new Set(services.map(s => s.category).filter(Boolean))];
  
  const filteredServices = selectedCategory === "Sve" 
    ? services 
    : services.filter(s => s.category === selectedCategory);

  return (
    <>
      <BarbershopNav />
      
      {/* Hero Section */}
      <section className="pt-32 pb-16 bg-gradient-dark relative">
        <div className="absolute inset-0 opacity-30 mix-blend-overlay"
          style={{ backgroundImage: 'var(--texture-noise)' }} 
        />
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/20 backdrop-blur-sm rounded-full mb-6">
              <Scissors className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary uppercase tracking-wider">
                Premium Usluge
              </span>
            </div>
            <h1 className="text-6xl md:text-7xl font-bebas text-foreground mb-4">
              NAŠE USLUGE
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Od klasičnih do modernih stilova, nudimo sve što vam je potrebno za savršen izgled
            </p>
          </div>
        </div>
      </section>

      {/* Category Filter */}
      <section className="py-8 bg-card border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap gap-2 justify-center">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className={selectedCategory === category ? "bg-gradient-gold text-background" : ""}
              >
                {category.toUpperCase()}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {filteredServices.map((service) => (
              <Card key={service.id} className="group hover:shadow-gold transition-all duration-300 border-border/50 overflow-hidden">
                {service.popular && (
                  <div className="h-1 bg-gradient-gold" />
                )}
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-2xl font-bebas text-foreground group-hover:text-primary transition-colors">
                      {service.name}
                    </CardTitle>
                    {service.popular && (
                      <Badge className="bg-primary/10 text-primary border-primary/20">
                        POPULARNO
                      </Badge>
                    )}
                  </div>
                  <p className="text-muted-foreground mt-2">{service.description}</p>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>{service.duration} min</span>
                    </div>
                    <div className="text-3xl font-bebas text-primary">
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
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-card relative">
        <div className="absolute inset-0 opacity-30 mix-blend-overlay"
          style={{ backgroundImage: 'var(--texture-noise)' }} 
        />
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-5xl font-bebas text-foreground mb-4">
              SPREMNI ZA TRANSFORMACIJU?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Rezervirajte svoj termin danas i prepustite se rukama naših majstora
            </p>
            <Button 
              size="lg"
              className="bg-gradient-gold text-background hover:shadow-gold transition-all duration-300 px-8 py-6 text-lg font-semibold"
              onClick={() => navigate('/booking')}
            >
              REZERVIRAJ SADA
              <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>
    </>
  );
};

export default Services;