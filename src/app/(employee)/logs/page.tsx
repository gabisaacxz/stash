import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { AttendanceLogSchema, type AttendanceLog } from "@/lib/validations/logs";
import { LogCard } from "@/components/attendance/log-card";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function LogsPage() {
  const session = await getServerSession(authOptions);

  // CRITICAL DEBUG: Keep an eye on your VS Code Terminal
  console.log("--- DEBUG LOGS PAGE ---");
  console.log("Session Status:", !!session ? "✅ Active" : "❌ NULL");
  
  if (!session?.user) {
    console.log("Redirecting to login: No session found.");
    redirect("/login");
  }

  console.log("Targeting User ID:", session.user.id);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-black uppercase tracking-tighter text-slate-800 italic">
          My Logs
        </h1>
        <div className="flex items-center gap-2">
          <div className="h-1 w-8 bg-[#C62828]" />
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
            Your Attendance History
          </p>
        </div>
      </div>

      <div className="grid gap-4">
        {/* Server Component data fetch */}
        <AttendanceLogList userId={session.user.id} />
      </div>
    </div>
  );
}

async function AttendanceLogList({ userId }: { userId: string }) {
  // Direct DB Sync: No hardcoding
  const rawLogs = await prisma.attendanceLog.findMany({
    where: { userId: userId },
    include: { 
      site: true // Ensures siteName is available for LogCard
    },
    orderBy: { attendanceDate: 'desc' },
  });

  console.log(`DB SYNC: Found ${rawLogs.length} records for ${userId}`);

  // Validate database rows against your Zod Schema with proper TS Types
  const validatedLogs = rawLogs.map((log) => {
    const result = AttendanceLogSchema.safeParse(log);
    if (!result.success) {
      console.log(`❌ Schema Mismatch on Log ${log.id}:`, result.error.format());
      return null;
    }

    // Merging result.data ensures we use the Zod-transformed values (like Dates)
    return { ...log, ...result.data } as AttendanceLog;
  }).filter((log): log is AttendanceLog => log !== null); // Fixes the "Unexpected any" error

  if (validatedLogs.length === 0) {
    return (
      <Card className="border-dashed shadow-none bg-slate-50/50">
        <CardContent className="py-16 text-center">
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
            No verified records found in Supabase
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4">
      {validatedLogs.map((log) => (
        <LogCard key={log.id} log={log} />
      ))}
    </div>
  );
}