import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { eq, and, isNull, or } from "drizzle-orm";
import { db, announcements, groupMembers } from "db";
import { createAnnouncementSchema } from "shared";
import type { ApiResponse } from "shared";
import { authMiddleware, type AuthVariables } from "../middleware/auth";
import { requireRole } from "../middleware/role-guard";
import { AppError } from "../lib/errors";
const announcementsRoute = new Hono<{
    Variables: AuthVariables;
}>();
announcementsRoute.use("/*", authMiddleware);
announcementsRoute.get("/", async (c) => {
    const currentUser = c.get("user");
    if (currentUser.role === "admin") {
        const result = await db.query.announcements.findMany({
            with: { group: true, creator: true },
            orderBy: (t, { desc }) => [desc(t.createdAt)],
        });
        return c.json<ApiResponse>({ success: true, data: result });
    }
    const memberships = await db.query.groupMembers.findMany({
        where: and(eq(groupMembers.userId, currentUser.id), isNull(groupMembers.leftAt)),
    });
    const userGroupIds = memberships.map((m) => m.groupId);
    const result = await db.query.announcements.findMany({
        where: userGroupIds.length > 0
            ? or(isNull(announcements.groupId), ...userGroupIds.map((gId) => eq(announcements.groupId, gId)))
            : isNull(announcements.groupId),
        with: { group: true, creator: true },
        orderBy: (t, { desc }) => [desc(t.createdAt)],
    });
    return c.json<ApiResponse>({ success: true, data: result });
});
announcementsRoute.post("/", requireRole("group_leader", "admin"), zValidator("json", createAnnouncementSchema), async (c) => {
    const body = c.req.valid("json");
    const currentUser = c.get("user");
    if (body.type === "group" && !body.groupId) {
        throw new AppError(400, "Grup duyurusu için groupId gereklidir");
    }
    if ((body.type === "general" || body.type === "urgent") && currentUser.role !== "admin") {
        throw new AppError(403, "Genel ve acil duyurular sadece yöneticiler tarafından oluşturulabilir");
    }
    const [newAnnouncement] = await db
        .insert(announcements)
        .values({
        title: body.title,
        body: body.body,
        type: body.type,
        groupId: body.groupId ?? null,
        createdBy: currentUser.id,
    })
        .returning();
    return c.json<ApiResponse>({
        success: true,
        data: newAnnouncement,
        message: "Duyuru oluşturuldu",
    }, 201);
});
export default announcementsRoute;
