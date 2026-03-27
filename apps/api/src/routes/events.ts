import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { db, events, groups } from "db";
import { createEventSchema, updateEventSchema } from "shared";
import type { ApiResponse } from "shared";
import { authMiddleware, type AuthVariables } from "../middleware/auth";
import { requireRole } from "../middleware/role-guard";
import { AppError } from "../lib/errors";
const eventsRoute = new Hono<{
    Variables: AuthVariables;
}>();
eventsRoute.use("/*", authMiddleware);
eventsRoute.get("/", async (c) => {
    const groupId = c.req.query("groupId");
    const result = await db.query.events.findMany({
        ...(groupId ? { where: eq(events.groupId, groupId) } : {}),
        with: { group: true, creator: true },
        orderBy: (t, { desc }) => [desc(t.scheduledAt)],
    });
    return c.json<ApiResponse>({ success: true, data: result });
});
eventsRoute.get("/:id", async (c) => {
    const eventId = c.req.param("id");
    const event = await db.query.events.findFirst({
        where: eq(events.id, eventId),
        with: {
            group: true,
            creator: true,
            attendanceRecords: { with: { user: true } },
            materials: { orderBy: (m, { asc }) => [asc(m.sortOrder)] },
        },
    });
    if (!event)
        throw new AppError(404, "Etkinlik bulunamadı");
    return c.json<ApiResponse>({ success: true, data: event });
});
eventsRoute.post("/", requireRole("group_leader", "admin"), zValidator("json", createEventSchema), async (c) => {
    const body = c.req.valid("json");
    const currentUser = c.get("user");
    const group = await db.query.groups.findFirst({
        where: eq(groups.id, body.groupId),
    });
    if (!group)
        throw new AppError(404, "Grup bulunamadı");
    if (currentUser.role === "group_leader" &&
        group.leaderId !== currentUser.id) {
        throw new AppError(403, "Sadece kendi grubunuz için etkinlik oluşturabilirsiniz");
    }
    const [newEvent] = await db
        .insert(events)
        .values({
        groupId: body.groupId,
        title: body.title,
        description: body.description ?? null,
        scheduledAt: new Date(body.scheduledAt),
        location: body.location ?? null,
        createdBy: currentUser.id,
    })
        .returning();
    return c.json<ApiResponse>({
        success: true,
        data: newEvent,
        message: "Etkinlik oluşturuldu",
    }, 201);
});
eventsRoute.patch("/:id", requireRole("group_leader", "admin"), zValidator("json", updateEventSchema), async (c) => {
    const eventId = c.req.param("id");
    const body = c.req.valid("json");
    const currentUser = c.get("user");
    const existing = await db.query.events.findFirst({
        where: eq(events.id, eventId),
        with: { group: true },
    });
    if (!existing)
        throw new AppError(404, "Etkinlik bulunamadı");
    if (currentUser.role === "group_leader" &&
        existing.group.leaderId !== currentUser.id) {
        throw new AppError(403, "Bu etkinliği güncelleme yetkiniz yok");
    }
    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (body.title !== undefined)
        updateData.title = body.title;
    if (body.description !== undefined)
        updateData.description = body.description;
    if (body.scheduledAt !== undefined)
        updateData.scheduledAt = new Date(body.scheduledAt);
    if (body.location !== undefined)
        updateData.location = body.location;
    const [updated] = await db
        .update(events)
        .set(updateData)
        .where(eq(events.id, eventId))
        .returning();
    return c.json<ApiResponse>({ success: true, data: updated });
});
export default eventsRoute;
