import { z } from "zod";
const attendanceRecordSchema = z.object({
    userId: z.string().uuid(),
    status: z.enum(["present", "absent"]),
});
export const submitAttendanceSchema = z.object({
    eventId: z.string().uuid(),
    records: z.array(attendanceRecordSchema).min(1, "En az bir yoklama kaydı gereklidir"),
});
export type SubmitAttendanceInput = z.infer<typeof submitAttendanceSchema>;
