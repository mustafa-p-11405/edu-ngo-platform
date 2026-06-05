import { z } from "zod";

// ─── Şehir Oluşturma ────────────────────────────────────────────────────────
export const createCitySchema = z.object({
  name: z.string().min(1, "Şehir adı boş bırakılamaz").max(100),
});

export type CreateCityInput = z.infer<typeof createCitySchema>;

// ─── Şehir Güncelleme ────────────────────────────────────────────────────────
export const updateCitySchema = z.object({
  name: z.string().min(1, "Şehir adı boş bırakılamaz").max(100).optional(),
});

export type UpdateCityInput = z.infer<typeof updateCitySchema>;
