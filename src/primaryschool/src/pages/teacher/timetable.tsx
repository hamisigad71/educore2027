import React, { useState } from "react";
import { 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  MapPin, 
  Users,
  Download,
  Printer,
  CalendarDays,
  CheckCircle2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";

const TimetablePage = () => {
  const { toast } = useToast();
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const hours = ["08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM"];

  const schedule: Record<string, any> = {
    "Mon-08:00 AM": { subject: "Science", class: "6A", room: "Lab 2", color: "bg-emerald-50/90 text-emerald-900 border-emerald-200/60 border-l-[4px] border-l-emerald-500" },
    "Mon-10:00 AM": { subject: "Science", class: "6B", room: "Lab 2", color: "bg-emerald-50/90 text-emerald-900 border-emerald-200/60 border-l-[4px] border-l-emerald-500" },
    "Tue-09:00 AM": { subject: "Math", class: "7A", room: "Room 104", color: "bg-indigo-50/90 text-indigo-900 border-indigo-200/60 border-l-[4px] border-l-indigo-500" },
    "Tue-11:00 AM": { subject: "Math", class: "7B", room: "Room 105", color: "bg-indigo-50/90 text-indigo-900 border-indigo-200/60 border-l-[4px] border-l-indigo-500" },
    "Wed-08:00 AM": { subject: "Science", class: "6A", room: "Lab 2", color: "bg-emerald-50/90 text-emerald-900 border-emerald-200/60 border-l-[4px] border-l-emerald-500" },
    "Wed-01:00 PM": { subject: "Club", class: "Enviro", room: "Garden", color: "bg-amber-50/90 text-amber-900 border-amber-200/60 border-l-[4px] border-l-amber-500" },
    "Thu-10:00 AM": { subject: "Math", class: "7A", room: "Room 104", color: "bg-indigo-50/90 text-indigo-900 border-indigo-200/60 border-l-[4px] border-l-indigo-500" },
    "Fri-09:00 AM": { subject: "Science", class: "6B", room: "Lab 2", color: "bg-emerald-50/90 text-emerald-900 border-emerald-200/60 border-l-[4px] border-l-emerald-500" },
  };

  const handleExportPDF = () => {
    toast({
      title: "Generating Timetable PDF",
      description: "Teacher schedule exported successfully. Starting download...",
    });
    window.print();
  };

  const handlePrint = () => {
    window.print();
  };

  const getWeekLabel = () => {
    if (currentWeekOffset === 0) return "May 4 - May 10, 2025 (Current)";
    if (currentWeekOffset === 1) return "May 11 - May 17, 2025 (Next Week)";
    if (currentWeekOffset === -1) return "Apr 27 - May 3, 2025 (Previous Week)";
    return `Week Offset: ${currentWeekOffset > 0 ? `+${currentWeekOffset}` : currentWeekOffset}`;
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">My Timetable</h1>
          <p className="text-slate-500 font-medium">Weekly teaching schedule and venue allocations.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            onClick={handleExportPDF}
            className="rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm"
          >
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
          <Button 
            variant="outline" 
            onClick={handlePrint}
            className="rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm"
          >
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
          <Button 
            onClick={() => setCurrentWeekOffset(0)}
            className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
          >
            Current Week
          </Button>
        </div>
      </div>

      {/* Date Navigator */}
      <div className="flex items-center justify-between bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setCurrentWeekOffset(c => c - 1)}
            className="rounded-xl h-9 w-9 text-slate-500 hover:text-slate-900"
          >
            <ChevronLeft size={18} />
          </Button>
          <div className="flex items-center gap-2 px-4 py-1.5 bg-indigo-50/50 rounded-xl">
            <CalendarDays size={16} className="text-indigo-600" />
            <span className="text-sm font-bold text-indigo-700">{getWeekLabel()}</span>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setCurrentWeekOffset(c => c + 1)}
            className="rounded-xl h-9 w-9 text-slate-500 hover:text-slate-900"
          >
            <ChevronRight size={18} />
          </Button>
        </div>
        <div className="flex items-center gap-2 pr-2">
          <Badge variant="outline" className="rounded-lg h-7 font-bold text-[10px] uppercase tracking-wider text-slate-400">Term 2</Badge>
          <Badge variant="outline" className="rounded-lg h-7 font-bold text-[10px] uppercase tracking-wider text-slate-400">Week {6 + currentWeekOffset}</Badge>
        </div>
      </div>

      {/* Timetable Grid */}
      <Card className="py-0">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead className="py-3.5 px-5 border-r w-24 text-center">
                  <Clock size={15} className="text-muted-foreground mx-auto" />
                </TableHead>
                {days.map(day => (
                  <TableHead key={day} className="py-3.5 px-4 text-center min-w-[160px]">
                    <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{day}</span>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {hours.map(hour => (
                <TableRow key={hour} className="group">
                  <TableCell className="py-5 px-4 border-r bg-muted/20 text-center align-top pt-6">
                    <span className="text-[11px] font-bold text-muted-foreground whitespace-nowrap">{hour}</span>
                  </TableCell>
                  {days.map(day => {
                    const session = schedule[`${day}-${hour}`];
                    return (
                      <TableCell key={day} className="p-2.5 border-r last:border-r-0 align-top h-[116px]">
                        {session ? (
                          <div className={cn(
                            "h-full p-3 rounded-lg border transition-colors cursor-pointer flex flex-col justify-between",
                            session.color
                          )}>
                            <div>
                              <span className="text-sm font-bold leading-tight block mb-1">{session.subject}</span>
                              <div className="flex items-center gap-1.5 opacity-80 mb-2">
                                <Users size={12} />
                                <span className="text-xs font-semibold">{session.class}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 opacity-80 mt-auto bg-black/5 w-fit px-2 py-0.5 rounded-md">
                              <MapPin size={12} />
                              <span className="text-[11px] font-semibold">{session.room}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="w-full h-full min-h-[96px]" />
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Legend & Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">Teaching Load Summary</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500 font-medium">Total Weekly Hours</span>
              <span className="font-bold text-slate-900">22.5 hrs</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-indigo-600 h-full w-[75%]" />
            </div>
            <p className="text-[10px] text-slate-400 leading-normal italic">
              *Your maximum teaching load is 30 hours per week as per school policy.
            </p>
          </CardContent>
        </Card>
        
        <div className="flex flex-col justify-center gap-3">
           <div className="flex items-center gap-3 p-3.5 rounded-xl bg-indigo-50/40 border border-indigo-200/60 border-l-[4px] border-l-indigo-500 shadow-sm">
             <span className="text-sm font-bold text-indigo-900">Mathematics Dept</span>
           </div>
           <div className="flex items-center gap-3 p-3.5 rounded-xl bg-emerald-50/40 border border-emerald-200/60 border-l-[4px] border-l-emerald-500 shadow-sm">
             <span className="text-sm font-bold text-emerald-900">Science Dept</span>
           </div>
           <div className="flex items-center gap-3 p-3.5 rounded-xl bg-amber-50/40 border border-amber-200/60 border-l-[4px] border-l-amber-500 shadow-sm">
             <span className="text-sm font-bold text-amber-900">Extra-Curricular Tasks</span>
           </div>
        </div>
      </div>
    </div>
  );
};

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(" ");
}

export default TimetablePage;
