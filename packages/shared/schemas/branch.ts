import { z } from "zod";

// ─── Şube Oluşturma ─────────────────────────────────────────────────────────
export const createBranchSchema = z.object({
  name: z.string().min(1, "Şube adı boş bırakılamaz").max(150),
  cityId: z.number().int().positive("Şehir seçimi zorunludur"),
});

export type CreateBranchInput = z.infer<typeof createBranchSchema>;

// ─── Şube Güncelleme ─────────────────────────────────────────────────────────
export const updateBranchSchema = z.object({
  name: z.string().min(1, "Şube adı boş bırakılamaz").max(150).optional(),
});

export type UpdateBranchInput = z.infer<typeof updateBranchSchema>;
