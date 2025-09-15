export interface Service {
  id: string;
  name: string;
  description?: string;
  duration: number; // in minutes
  price: number;
  category: string;
  popular?: boolean;
}

export interface Stylist {
  id: string;
  name: string;
  title: string;
  avatar?: string;
  rating?: number;
  specialties: string[];
  availability?: TimeSlot[];
}

export interface TimeSlot {
  date: string;
  time: string;
  available: boolean;
}

export interface Appointment {
  id: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  service: Service;
  stylist: Stylist;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: string;
}

export interface BookingData {
  service?: Service;
  stylist?: Stylist;
  date?: string;
  time?: string;
  clientInfo?: {
    name: string;
    email: string;
    phone: string;
  };
}