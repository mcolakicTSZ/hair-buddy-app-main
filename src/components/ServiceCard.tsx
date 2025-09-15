import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, DollarSign, Sparkles } from "lucide-react";
import { Service } from "@/types/booking";
import { Link } from "react-router-dom";

interface ServiceCardProps {
  service: Service;
}

const ServiceCard = ({ service }: ServiceCardProps) => {
  return (
    <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden">
      {service.popular && (
        <div className="bg-gradient-accent text-accent-foreground text-xs font-semibold px-3 py-1 absolute top-4 right-4 rounded-full z-10 flex items-center gap-1">
          <Sparkles className="h-3 w-3" />
          Popularno
        </div>
      )}
      
      <CardHeader>
        <CardTitle className="text-xl">{service.name}</CardTitle>
        {service.description && (
          <CardDescription>{service.description}</CardDescription>
        )}
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>{service.duration} min</span>
          </div>
          <div className="flex items-center gap-1 text-lg font-bold text-primary">
            <DollarSign className="h-4 w-4" />
            <span>{service.price}</span>
          </div>
        </div>
        
        <Link to={`/booking?service=${service.id}`} className="block">
          <Button variant="outline" className="w-full group-hover:bg-primary group-hover:text-primary-foreground">
            Rezerviraj
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
};

export default ServiceCard;