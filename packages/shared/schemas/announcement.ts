import { z } from "zod";

export const createAnnouncementSchema = z.object({
  title: z.string().min(1, "Duyuru başlığı boş bırakılamaz").max(200),
  body: z.string().min(1, "Duyuru içeriği boş bırakılamaz"),
  type: z.enum(["general", "group", "urgent"]),
  groupId: z.string().uuid().optional(),
  groupIds: z.array(z.string().uuid()).optional(),
});

export type CreateAnnouncementInput = z.infer<typeof createAnnouncementSchema>;
