import { z } from "zod";

export const baseUserSchema = z.object({
  nama: z.string().min(1),
  posisi: z.string().min(1),
  role: z.enum(["superadmin", "admin"]),
  email: z.string().email(),
  password: z.string().min(6),
});

export const updateUserSchema = z.object({
  nama: z.string().min(1).optional(),
  posisi: z.string().min(1).optional(),
  role: z.enum(["superadmin", "admin"]).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
});
