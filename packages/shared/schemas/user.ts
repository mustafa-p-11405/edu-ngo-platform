import { z } from "zod";
export const updateProfileSchema = z.object({
    firstName: z.string().min(1).max(100).optional(),
    lastName: z.string().min(1).max(100).optional(),
    phone: z.string().max(20).optional(),
    school: z.string().max(200).optional(),
    gradeLevel: z.number().int().min(1).max(12).optional(),
});
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export const updateUserStatusSchema = z.object({
    status: z.enum(["active", "suspended"]),
});
export type UpdateUserStatusInput = z.infer<typeof updateUserStatusSchema>;
