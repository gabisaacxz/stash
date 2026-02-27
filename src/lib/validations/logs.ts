import { z } from "zod";
import { DutyType } from "./attendance"; // Import existing enum to keep it DRY

export const AttendanceLogSchema = z.object({
  id: z.string(),
  userId: z.string(),
  // Date objects from Prisma
  attendanceDate: z.date().or(z.string().transform((val) => new Date(val))),
  timeIn: z.date().or(z.string().transform((val) => new Date(val))),
  timeOut: z.date().or(z.string().transform((val) => new Date(val))).nullable(),
  
  // Mapping the fields from your attendanceFormSchema
  dutyType: z.nativeEnum(DutyType).optional(),
  siteId: z.string().optional().nullable(),
  department: z.string().optional().nullable(),
  activities: z.string().optional().nullable(),
  
  // Relation data
  site: z.object({
    siteName: z.string(),
  }).optional().nullable(),
});

export type AttendanceLog = z.infer<typeof AttendanceLogSchema>;