import { z } from "zod";
export const createMaterialSchema = z.object({
    eventId: z.string().uuid(),
    title: z.string().min(1, "Materyal başlığı boş bırakılamaz").max(200),
    type: z.enum(["pdf", "image", "text", "quiz"]),
    fileUrl: z.string().url().optional(),
    content: z.string().optional(),
    sortOrder: z.number().int().min(0).optional(),
});
export type CreateMaterialInput = z.infer<typeof createMaterialSchema>;
