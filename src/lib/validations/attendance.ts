import { z } from "zod";

/**
 * SRP: This file is responsible ONLY for defining the 
 * shape and validation rules of Attendance data.
 */

// 1. Define DutyType Enum for Attendance Logs
export const DutyType = z.enum(["REGULAR", "OVERTIME", "NIGHT_DIFF"]);

export enum WorkCategory {
  HEAD_OFFICE = "HEAD_OFFICE",
  FIELD = "FIELD"
}

export const DEPARTMENTS = [
  "Finance and admin",
  "Human Resource",
  "Logistics",
  "Operations",
  "Sales and SAQ",
  "Telecom Enterprise"
] as const;

export const attendanceFormSchema = z
  .object({
    // Changed to string() because userId in DB is a UUID, not an email
    userId: z.string().min(1, "User ID is required"), 
    workCategory: z.nativeEnum(WorkCategory),
    siteId: z.string().optional(),
    department: z.string().optional(),
    activities: z.string().optional(),
    attendanceDate: z.string(),
  })
  /**
   * Logical Validation: Ensures that users provide the 
   * correct location based on their work nature.
   */
  .superRefine((data, ctx) => {
    // If Office: Department is mandatory
    if (data.workCategory === WorkCategory.HEAD_OFFICE && !data.department) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Department is required for Head Office workers",
        path: ["department"],
      });
    }

    // If Field: Project Site is mandatory
    if (data.workCategory === WorkCategory.FIELD && !data.siteId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please select a project site",
        path: ["siteId"],
      });
    }
  });

export type AttendanceFormValues = z.infer<typeof attendanceFormSchema>;