import { z } from "zod";
export const createGroupSchema = z.object({
    name: z.string().min(1, "Grup adı boş bırakılamaz").max(150),
    description: z.string().optional(),
    branchId: z.number().int().positive(),
    leaderId: z.string().uuid().optional(),
});
export type CreateGroupInput = z.infer<typeof createGroupSchema>;
export const updateGroupSchema = z.object({
    name: z.string().min(1).max(150).optional(),
    description: z.string().optional(),
    leaderId: z.string().uuid().nullable().optional(),
});
export type UpdateGroupInput = z.infer<typeof updateGroupSchema>;
export const addGroupMemberSchema = z.object({
    userId: z.string().uuid(),
});
export type AddGroupMemberInput = z.infer<typeof addGroupMemberSchema>;
