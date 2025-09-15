import { Button } from "@/components/ui/button";
import { Calendar, Clock, Star, Scissors } from "lucide-react";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-subtle py-20 lg:py-32">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-accent/5 to-transparent" />
      
      <div className="container relative mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left">
            <h1 className="text-4xl lg:text-6xl font-bold text-foreground mb-6">
              Tvoja ljepota,{" "}
              <span className="bg-gradient-primary bg-clip-text text-transparent">
                naša strast
              </span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Rezerviraj svoj termin online u samo nekoliko klikova. 
              Profesionalne frizerske usluge prilagođene tvojim potrebama.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-12">
              <Link to="/booking">
                <Button variant="gradient" size="xl" className="w-full sm:w-auto">
                  <Calendar className="mr-2 h-5 w-5" />
                  Rezerviraj sada
                </Button>
              </Link>
              <Link to="/services">
                <Button variant="outline" size="xl" className="w-full sm:w-auto">
                  Pogledaj usluge
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap gap-6 justify-center lg:justify-start">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                <span className="text-sm text-muted-foreground">
                  Radno vrijeme: 8:00 - 20:00
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-accent" />
                <span className="text-sm text-muted-foreground">
                  4.9/5 ocjena (200+ recenzija)
                </span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="bg-gradient-primary rounded-2xl p-1">
              <div className="bg-background rounded-xl p-8">
                <div className="space-y-4">
                  <div className="h-64 bg-gradient-accent rounded-lg flex items-center justify-center">
                    <div className="text-center text-accent-foreground">
                      <Scissors className="h-16 w-16 mx-auto mb-4" />
                      <p className="text-lg font-semibold">Profesionalne usluge</p>
                      <p className="text-sm">Od 2015. godine</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-card p-4 rounded-lg text-center">
                      <p className="text-2xl font-bold text-primary">500+</p>
                      <p className="text-sm text-muted-foreground">Zadovoljnih klijenata</p>
                    </div>
                    <div className="bg-card p-4 rounded-lg text-center">
                      <p className="text-2xl font-bold text-accent">12+</p>
                      <p className="text-sm text-muted-foreground">Vrsta usluga</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;