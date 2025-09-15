import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Scissors, Clock, Award, Star } from "lucide-react";
import barbershopHero from "@/assets/barbershop-hero.jpg";

const BarbershopHero = () => {
  const navigate = useNavigate();
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background Image with Parallax */}
      <div 
        className="absolute inset-0 z-0"
        style={{ transform: `translateY(${scrollY * 0.5}px)` }}
      >
        <img 
          src={barbershopHero}
          alt="Barbershop interior"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
      </div>

      {/* Noise Texture Overlay */}
      <div className="absolute inset-0 opacity-30 mix-blend-overlay"
        style={{ backgroundImage: 'var(--texture-noise)' }} 
      />

      {/* Content */}
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/20 backdrop-blur-sm rounded-full mb-6 animate-fade-in">
            <Scissors className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary uppercase tracking-wider">
              Premium Barbershop
            </span>
          </div>

          {/* Main Title */}
          <h1 className="text-7xl md:text-8xl lg:text-9xl font-bebas text-foreground mb-4 leading-none animate-fade-in"
              style={{ animationDelay: '100ms' }}>
            THE BARBER
          </h1>
          
          {/* Subtitle */}
          <p className="text-2xl md:text-3xl text-muted-foreground mb-8 font-light animate-fade-in"
             style={{ animationDelay: '200ms' }}>
            Gdje stil susreće tradiciju
          </p>

          {/* Features */}
          <div className="flex flex-wrap gap-6 mb-10 animate-fade-in"
               style={{ animationDelay: '300ms' }}>
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-primary" />
              <span className="text-muted-foreground">Certificirani majstori</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              <span className="text-muted-foreground">Bez čekanja</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-primary" />
              <span className="text-muted-foreground">5.0 ocjena</span>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-wrap gap-4 animate-fade-in"
               style={{ animationDelay: '400ms' }}>
            <Button 
              size="lg"
              className="group bg-gradient-gold text-background hover:shadow-gold transition-all duration-300 px-8 py-6 text-lg font-semibold"
              onClick={() => navigate('/booking')}
            >
              REZERVIRAJ TERMIN
              <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button 
              size="lg"
              variant="outline"
              className="border-primary/50 hover:bg-primary/10 px-8 py-6 text-lg"
              onClick={() => navigate('/services')}
            >
              NAŠE USLUGE
            </Button>
          </div>

          {/* Working Hours */}
          <div className="mt-12 p-6 bg-card/50 backdrop-blur-sm rounded-lg border border-primary/20 inline-block animate-fade-in"
               style={{ animationDelay: '500ms' }}>
            <p className="text-sm font-medium text-primary uppercase tracking-wider mb-2">Radno vrijeme</p>
            <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-sm">
              <span className="text-muted-foreground">Pon - Pet</span>
              <span className="text-foreground font-medium">09:00 - 20:00</span>
              <span className="text-muted-foreground">Subota</span>
              <span className="text-foreground font-medium">09:00 - 18:00</span>
              <span className="text-muted-foreground">Nedjelja</span>
              <span className="text-foreground font-medium">Zatvoreno</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border-2 border-primary/50 rounded-full flex justify-center">
          <div className="w-1 h-3 bg-primary rounded-full mt-2" />
        </div>
      </div>
    </section>
  );
};

export default BarbershopHero;