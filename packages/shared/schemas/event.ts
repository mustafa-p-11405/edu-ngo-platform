import { z } from "zod";

export const createEventSchema = z.object({
  groupId: z.string().uuid().nullable().optional(),
  groupIds: z.array(z.string().uuid()).optional(),
  title: z.string().min(1, "Etkinlik başlığı boş bırakılamaz").max(200),
  description: z.string().optional(),
  scheduledAt: z.string().datetime({ message: "Geçerli bir tarih/saat giriniz" }),
  location: z.string().max(300).optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;

export const updateEventSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().optional(),
  scheduledAt: z.string().datetime().optional(),
  location: z.string().max(300).optional(),
});

export type UpdateEventInput = z.infer<typeof updateEventSchema>;
