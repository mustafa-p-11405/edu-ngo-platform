import { z } from "zod";

// ─── Profil Güncelleme ──────────────────────────────────────────────────────────
export const updateProfileSchema = z.object({
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  phoneNumber: z.string().max(20).optional(),
  school: z.string().max(200).optional(),
  gradeLevel: z.number().int().min(1).max(12).optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

// ─── Kullanıcı Durumu Güncelleme (Admin) ────────────────────────────────────────
export const updateUserStatusSchema = z.object({
  status: z.enum(["active", "suspended"]),
});

export type UpdateUserStatusInput = z.infer<typeof updateUserStatusSchema>;
