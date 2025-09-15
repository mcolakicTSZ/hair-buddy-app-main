import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { hr } from "date-fns/locale";
import { Calendar as CalendarIcon, Clock, CheckCircle, X } from "lucide-react";

interface BookingCalendarProps {
  onDateSelect: (date: Date | undefined) => void;
  onTimeSelect: (time: string) => void;
  selectedDate?: Date;
  selectedTime?: string;
  occupiedSlots?: string[];
}

const BookingCalendar = ({ 
  onDateSelect, 
  onTimeSelect, 
  selectedDate, 
  selectedTime,
  occupiedSlots = []
}: BookingCalendarProps) => {
  const [date, setDate] = useState<Date | undefined>(selectedDate);
  
  const morningSlots = ["08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30"];
  const afternoonSlots = ["12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30"];
  const eveningSlots = ["16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30"];


  const handleDateSelect = (newDate: Date | undefined) => {
    setDate(newDate);
    onDateSelect(newDate);
  };

  const isTimeSlotAvailable = (time: string) => {
    return !occupiedSlots || !occupiedSlots.includes(time);
  };

  const getTimeSlotStatus = (time: string) => {
    if (selectedTime === time) return "selected";
    if (occupiedSlots && occupiedSlots.includes(time)) return "booked";
    return "available";
  };

  const TimeSlotButton = ({ time, period }: { time: string; period: string }) => {
    const status = getTimeSlotStatus(time);
    const isSelected = selectedTime === time;
    const isBooked = status === "booked";
    
    return (
      <div className="relative group">
        <Button
          variant={isSelected ? "default" : isBooked ? "ghost" : "outline"}
          size="sm"
          disabled={isBooked}
          onClick={() => !isBooked && onTimeSelect(time)}
          className={`
            w-full transition-all duration-200
            ${isSelected ? 
              "bg-gradient-primary text-primary-foreground shadow-lg shadow-primary/20 scale-105" : 
              isBooked ?
              "opacity-50 cursor-not-allowed line-through" :
              "hover:border-primary hover:bg-primary/10 hover:scale-105"}
          `}
        >
          <span className="font-medium">{time}</span>
        </Button>
        
        {isSelected && (
          <CheckCircle className="absolute -top-2 -right-2 h-5 w-5 text-primary animate-scale-in" />
        )}
        {isBooked && (
          <X className="absolute -top-2 -right-2 h-5 w-5 text-destructive" />
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Calendar Card */}
        <Card className="hover:shadow-lg transition-all duration-300 overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-primary/10 to-accent/10">
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5 text-primary" />
              Odaberite datum
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <Calendar
              mode="single"
              selected={date}
              onSelect={handleDateSelect}
              disabled={(date) => {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                return date < today || date.getDay() === 0;
              }}
              locale={hr}
              className="rounded-md border-0 w-full"
              classNames={{
                months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
                month: "space-y-4",
                caption: "flex justify-center pt-1 relative items-center",
                caption_label: "text-sm font-medium",
                nav: "space-x-1 flex items-center",
                nav_button: "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100",
                nav_button_previous: "absolute left-1",
                nav_button_next: "absolute right-1",
                table: "w-full border-collapse space-y-1",
                head_row: "flex",
                head_cell: "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]",
                row: "flex w-full mt-2",
                cell: "text-center text-sm p-0 relative [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
                day: "h-9 w-9 p-0 font-normal aria-selected:opacity-100 hover:bg-accent hover:text-accent-foreground",
                day_selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
                day_today: "bg-accent text-accent-foreground",
                day_outside: "text-muted-foreground opacity-50",
                day_disabled: "text-muted-foreground opacity-50",
                day_range_middle: "aria-selected:bg-accent aria-selected:text-accent-foreground",
                day_hidden: "invisible",
              }}
            />
            
            {date && (
              <div className="mt-4 p-3 bg-primary/5 rounded-lg animate-fade-in">
                <p className="text-sm text-center">
                  <span className="font-medium">Odabrani datum:</span> {format(date, "EEEE, d. MMMM yyyy.", { locale: hr })}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Time Slots Card */}
        <Card className="hover:shadow-lg transition-all duration-300 overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-accent/10 to-primary/10">
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              {date ? `Termini za ${format(date, "d. MMM", { locale: hr })}` : "Odaberite termin"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {!date ? (
              <div className="text-center py-12 text-muted-foreground">
                <CalendarIcon className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>Prvo odaberite datum</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Morning slots */}
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                    Jutro
                  </h4>
                  <div className="grid grid-cols-4 gap-2">
                    {morningSlots.map((time) => (
                      <TimeSlotButton key={time} time={time} period="morning" />
                    ))}
                  </div>
                </div>

                {/* Afternoon slots */}
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    Poslijepodne
                  </h4>
                  <div className="grid grid-cols-4 gap-2">
                    {afternoonSlots.map((time) => (
                      <TimeSlotButton key={time} time={time} period="afternoon" />
                    ))}
                  </div>
                </div>

                {/* Evening slots */}
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                    Večer
                  </h4>
                  <div className="grid grid-cols-4 gap-2">
                    {eveningSlots.map((time) => (
                      <TimeSlotButton key={time} time={time} period="evening" />
                    ))}
                  </div>
                </div>

              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BookingCalendar;