import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(4,"Password must be at least 6 characters"),
});

export type LoginValues = z.infer<typeof loginSchema>;