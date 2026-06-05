import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { eq, and, isNull, or, inArray, sql } from "drizzle-orm";
import { db, announcements, announcementGroups, groups, groupMembers } from "db";
import { createAnnouncementSchema } from "shared";
import type { ApiResponse } from "shared";
import { authMiddleware, type AuthVariables } from "../middleware/auth";
import { requireRole } from "../middleware/role-guard";
import { AppError } from "../lib/errors";

const announcementsRoute = new Hono<{ Variables: AuthVariables }>();

announcementsRoute.use("/*", authMiddleware);

// ─── GET /announcements ─────────────────────────────────────────────────────
// Admin: tüm duyurular
// Group leader/Student: public (general/urgent) + kendi grup duyuruları
announcementsRoute.get("/", async (c) => {
  const currentUser = c.get("user");

  if (currentUser.role === "admin") {
    const result = await db.query.announcements.findMany({
      with: { group: true, creator: true, announcementGroups: { with: { group: true } } },
      orderBy: (t, { desc }) => [desc(t.createdAt)],
    });
    return c.json<ApiResponse>({ success: true, data: result });
  }

  // Kullanıcının erişebileceği grup ID'leri
  let userGroupIds: string[];

  if (currentUser.role === "group_leader") {
    const ledGroups = await db.query.groups.findMany({
      where: eq(groups.leaderId, currentUser.id),
    });
    userGroupIds = ledGroups.map((g) => g.id);
  } else {
    const memberships = await db.query.groupMembers.findMany({
      where: and(
        eq(groupMembers.userId, currentUser.id),
        isNull(groupMembers.leftAt),
      ),
    });
    userGroupIds = memberships.map((m) => m.groupId);
  }

  // Public duyurular (groupId IS NULL) + kendi grup duyuruları (groupId + join table)
  const conditions: any[] = userGroupIds.length > 0
    ? [
        or(
          isNull(announcements.groupId),
          inArray(announcements.groupId, userGroupIds),
          sql`EXISTS (SELECT 1 FROM announcement_groups ag WHERE ag.announcement_id = ${announcements.id} AND ag.group_id IN (${sql.join(userGroupIds.map((id) => sql`${id}`), sql`, `)}))`,
        ),
      ]
    : [isNull(announcements.groupId)];

  const result = await db.query.announcements.findMany({
    where: and(...conditions),
    with: { group: true, creator: true, announcementGroups: { with: { group: true } } },
    orderBy: (t, { desc }) => [desc(t.createdAt)],
  });

  return c.json<ApiResponse>({ success: true, data: result });
});

// ─── POST /announcements ────────────────────────────────────────────────────
// Admin: her türlü duyuru | Group leader: sadece kendi grubuna (type="group")
announcementsRoute.post(
  "/",
  requireRole("group_leader", "admin"),
  zValidator("json", createAnnouncementSchema),
  async (c) => {
    const body = c.req.valid("json");
    const currentUser = c.get("user");

    // Toplanacak hedef grup ID'leri
    const targetGroupIds: string[] = [];
    if (body.groupIds) targetGroupIds.push(...body.groupIds);
    if (body.groupId && !targetGroupIds.includes(body.groupId)) {
      targetGroupIds.push(body.groupId);
    }

    // Grup duyurusu ise en az bir grup ID'si gerekli
    if (body.type === "group" && targetGroupIds.length === 0) {
      throw new AppError(400, "Grup duyurusu için en az bir grup seçilmelidir");
    }

    // Genel/acil duyurular sadece admin
    if ((body.type === "general" || body.type === "urgent") && currentUser.role !== "admin") {
      throw new AppError(403, "Genel ve acil duyurular sadece yöneticiler tarafından oluşturulabilir");
    }

    // Group leader: sadece kendi grubuna duyuru yapabilir
    if (currentUser.role === "group_leader") {
      for (const gid of targetGroupIds) {
        const group = await db.query.groups.findFirst({
          where: eq(groups.id, gid),
        });
        if (!group) throw new AppError(404, "Grup bulunamadı");
        if (group.leaderId !== currentUser.id) {
          throw new AppError(403, "Sadece kendi grubunuz için duyuru oluşturabilirsiniz");
        }
      }
    }

    const [newAnnouncement] = await db
      .insert(announcements)
      .values({
        title: body.title,
        body: body.body,
        type: body.type,
        groupId: targetGroupIds.length === 1 ? targetGroupIds[0] : null,
        createdBy: currentUser.id,
      })
      .returning();

    // Birden çok grup seçildiyse join table'a kaydet
    if (targetGroupIds.length > 0) {
      await db.insert(announcementGroups).values(
        targetGroupIds.map((gid) => ({
          announcementId: newAnnouncement.id,
          groupId: gid,
        })),
      );
    }

    return c.json<ApiResponse>(
      { success: true, data: newAnnouncement, message: "Duyuru oluşturuldu" },
      201,
    );
  },
);

// ─── DELETE /announcements/:id ──────────────────────────────────────────────
// Admin: herhangi duyuru | Group leader: kendi oluşturduğu duyuru
announcementsRoute.delete("/:id", async (c) => {
  const announcementId = c.req.param("id");
  const currentUser = c.get("user");

  const announcement = await db.query.announcements.findFirst({
    where: eq(announcements.id, announcementId),
  });

  if (!announcement) throw new AppError(404, "Duyuru bulunamadı");

  // Admin herhangi duyuruyu silebilir, group leader kendi duyurusunu
  if (currentUser.role !== "admin" && announcement.createdBy !== currentUser.id) {
    throw new AppError(403, "Bu duyuruyu silme yetkiniz yok");
  }

  await db.delete(announcements).where(eq(announcements.id, announcementId));

  return c.json<ApiResponse>({ success: true, message: "Duyuru silindi" });
});

export default announcementsRoute;
