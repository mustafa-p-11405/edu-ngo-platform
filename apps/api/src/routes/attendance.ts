import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { db, attendance, events, groups } from "db";
import { submitAttendanceSchema } from "shared";
import type { ApiResponse } from "shared";
import { authMiddleware, type AuthVariables } from "../middleware/auth";
import { requireRole } from "../middleware/role-guard";
import { AppError } from "../lib/errors";
const attendanceRoute = new Hono<{
    Variables: AuthVariables;
}>();
attendanceRoute.use("/*", authMiddleware);
attendanceRoute.post("/", requireRole("group_leader", "admin"), zValidator("json", submitAttendanceSchema), async (c) => {
    const body = c.req.valid("json");
    const currentUser = c.get("user");
    const event = await db.query.events.findFirst({
        where: eq(events.id, body.eventId),
        with: { group: true },
    });
    if (!event)
        throw new AppError(404, "Etkinlik bulunamadı");
    if (currentUser.role === "group_leader" && event.group.leaderId !== currentUser.id) {
        throw new AppError(403, "Bu etkinlik için yoklama alma yetkiniz yok");
    }
    const results = [];
    for (const record of body.records) {
        const [result] = await db
            .insert(attendance)
            .values({
            eventId: body.eventId,
            userId: record.userId,
            status: record.status,
            markedBy: currentUser.id,
        })
            .onConflictDoUpdate({
            target: [attendance.eventId, attendance.userId],
            set: {
                status: record.status,
                markedBy: currentUser.id,
            },
        })
            .returning();
        results.push(result);
    }
    return c.json<ApiResponse>({
        success: true,
        data: results,
        message: `${results.length} yoklama kaydı işlendi`,
    });
});
attendanceRoute.get("/", async (c) => {
    const eventId = c.req.query("eventId");
    if (!eventId)
        throw new AppError(400, "eventId parametresi gereklidir");
    const records = await db.query.attendance.findMany({
        where: eq(attendance.eventId, eventId),
        with: { user: true, marker: true },
    });
    return c.json<ApiResponse>({ success: true, data: records });
});
export default attendanceRoute;
