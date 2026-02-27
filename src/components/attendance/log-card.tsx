import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, AlertCircle, CheckCircle2 } from "lucide-react";
import { z } from "zod";
import { AttendanceLogSchema } from "@/lib/validations/logs";

// Infers the type directly from your Zod schema
type AttendanceLog = z.infer<typeof AttendanceLogSchema> & {
  site?: { siteName: string } | null;
  user?: { name: string | null } | null;
};

interface LogCardProps {
  log: AttendanceLog;
  showName?: boolean;
}

export function LogCard({ log, showName = false }: LogCardProps) {
  const isIncomplete = !log.timeOut;

  // Formatting helper to keep JSX clean
  const formatTime = (date: Date | string | null) => {
    if (!date) return "--:--";
    return new Date(date).toLocaleTimeString('en-PH', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  return (
    <Card className={`overflow-hidden border-none shadow-md transition-all hover:shadow-lg ${
      isIncomplete ? 'ring-1 ring-amber-500/30' : 'hover:ring-1 hover:ring-green-500/30'
    }`}>
      {/* Visual Status Bar */}
      <div className={`h-1.5 w-full ${isIncomplete ? 'bg-amber-500' : 'bg-green-600'}`} />
      
      <CardContent className="p-5">
        <div className="flex justify-between items-start gap-4">
          <div className="space-y-1.5">
            {showName && (
              <p className="text-[10px] font-black uppercase text-[#C62828] tracking-widest leading-none mb-1">
                {log.user?.name || "Personnel"}
              </p>
            )}
            
            <h3 className="text-sm font-black text-slate-800 leading-none">
              {new Date(log.attendanceDate).toLocaleDateString('en-PH', { 
                month: 'short', day: 'numeric', year: 'numeric', weekday: 'short'
              })}
            </h3>

            <div className="flex items-center gap-1.5 text-slate-500">
              <MapPin size={12} className="text-[#C62828] shrink-0" />
              <span className="text-[10px] font-bold uppercase tracking-tight truncate max-w-[150px]">
                {log.site?.siteName || log.department || "General Duty"}
              </span>
            </div>
          </div>

          <Badge 
            variant="outline"
            className={`text-[9px] font-black uppercase tracking-[0.1em] rounded-none px-2.5 py-0.5 border-2 shadow-sm ${
              isIncomplete 
                ? 'bg-amber-50 text-amber-600 border-amber-200' 
                : 'bg-green-50 text-green-700 border-green-200'
            }`}
          >
            <span className="flex items-center gap-1">
              {isIncomplete ? <AlertCircle size={10} /> : <CheckCircle2 size={10} />}
              {isIncomplete ? "Action Required" : "Verified Log"}
            </span>
          </Badge>
        </div>

        {/* Time Tracking Grid */}
        <div className="mt-5 grid grid-cols-2 divide-x divide-slate-100 border-t border-slate-50 pt-4">
          <div className="px-2">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Clock size={10} className="text-slate-400" />
              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Time In</p>
            </div>
            <p className="text-sm font-bold text-center text-slate-700 tracking-tight">
              {formatTime(log.timeIn)}
            </p>
          </div>
          
          <div className="px-2">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Clock size={10} className="text-slate-400" />
              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Time Out</p>
            </div>
            <p className={`text-sm font-bold text-center tracking-tight ${
              isIncomplete ? 'text-amber-600 italic animate-pulse' : 'text-slate-700'
            }`}>
              {isIncomplete ? "MISSING" : formatTime(log.timeOut)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}