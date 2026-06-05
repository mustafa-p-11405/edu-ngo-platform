import { z } from "zod";

// ─── Kayıt (Register) ──────────────────────────────────────────────────────────
export const registerSchema = z.object({
  email: z.string().email("Geçerli bir e-posta adresi giriniz").max(255),
  password: z.string().min(8, "Şifre en az 8 karakter olmalıdır").max(128),
  firstName: z.string().min(1, "Ad boş bırakılamaz").max(100),
  lastName: z.string().min(1, "Soyad boş bırakılamaz").max(100),
  phoneNumber: z.string().max(20).optional(),
  school: z.string().max(200).optional(),
  gradeLevel: z.number().int().min(1).max(12).optional(),
  branchId: z.number().int().positive("Şube seçimi zorunludur"),
});

export type RegisterInput = z.infer<typeof registerSchema>;

// ─── Giriş (Login) ─────────────────────────────────────────────────────────────
export const loginSchema = z.object({
  email: z.string().email("Geçerli bir e-posta adresi giriniz"),
  password: z.string().min(1, "Şifre boş bırakılamaz"),
});

export type LoginInput = z.infer<typeof loginSchema>;
