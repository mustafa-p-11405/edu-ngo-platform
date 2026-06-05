import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { eq, or, isNull, and, inArray, sql } from "drizzle-orm";
import { db, events, eventGroups, groups, groupMembers } from "db";
import { createEventSchema, updateEventSchema } from "shared";
import type { ApiResponse } from "shared";
import { authMiddleware, type AuthVariables } from "../middleware/auth";
import { requireRole } from "../middleware/role-guard";
import { AppError } from "../lib/errors";

const eventsRoute = new Hono<{ Variables: AuthVariables }>();

eventsRoute.use("/*", authMiddleware);

// ─── Yardımcı: kullanıcının erişebileceği grup ID'lerini getir ──────────────
async function getUserGroupIds(userId: string): Promise<string[]> {
  const memberships = await db.query.groupMembers.findMany({
    where: and(eq(groupMembers.userId, userId), isNull(groupMembers.leftAt)),
  });
  return memberships.map((m) => m.groupId);
}

async function getLeaderGroupIds(userId: string): Promise<string[]> {
  const ledGroups = await db.query.groups.findMany({
    where: eq(groups.leaderId, userId),
  });
  return ledGroups.map((g) => g.id);
}

// ─── Yardımcı: event'in hedef grup ID'lerini getir (legacy groupId + join table) ──
async function getEventGroupIds(eventId: string): Promise<string[]> {
  const eg = await db.query.eventGroups.findMany({
    where: eq(eventGroups.eventId, eventId),
  });
  return eg.map((e) => e.groupId);
}

// ─── GET /events ────────────────────────────────────────────────────────────
// Admin: tüm etkinlikler
// Group leader: public + liderlik ettiği grup etkinlikleri
// Student: public + üyesi olduğu grup etkinlikleri
// İsteğe bağlı ?groupId=X filtresi
eventsRoute.get("/", async (c) => {
  const currentUser = c.get("user");
  const filterGroupId = c.req.query("groupId") ?? null;

  if (currentUser.role === "admin") {
    const conditions: any[] = [];
    if (filterGroupId) {
      conditions.push(
        or(
          eq(events.groupId, filterGroupId),
          sql`EXISTS (SELECT 1 FROM event_groups eg WHERE eg.event_id = ${events.id} AND eg.group_id = ${filterGroupId})`,
        ),
      );
    }

    const result = await db.query.events.findMany({
      ...(conditions.length > 0 ? { where: and(...conditions) } : {}),
      with: { group: true, creator: true, eventGroups: { with: { group: true } } },
      orderBy: (t, { desc }) => [desc(t.scheduledAt)],
    });
    return c.json<ApiResponse>({ success: true, data: result });
  }

  // Kullanıcının erişebileceği grup ID'leri
  let accessibleGroupIds: string[];

  if (currentUser.role === "group_leader") {
    accessibleGroupIds = await getLeaderGroupIds(currentUser.id);
  } else {
    accessibleGroupIds = await getUserGroupIds(currentUser.id);
  }

  // Public events (groupId IS NULL) + erişilebilir grup etkinlikleri
  // Ayrıca event_groups join table'dan da kontrol et
  const visibilityCondition =
    accessibleGroupIds.length > 0
      ? or(
          isNull(events.groupId),
          inArray(events.groupId, accessibleGroupIds),
          sql`EXISTS (SELECT 1 FROM event_groups eg WHERE eg.event_id = ${events.id} AND eg.group_id IN (${sql.join(accessibleGroupIds.map((id) => sql`${id}`), sql`, `)}))`,
        )
      : isNull(events.groupId);

  // Opsiyonel grup filtresi
  const conditions: any[] = [visibilityCondition];
  if (filterGroupId) {
    conditions.push(
      or(
        eq(events.groupId, filterGroupId),
        sql`EXISTS (SELECT 1 FROM event_groups eg WHERE eg.event_id = ${events.id} AND eg.group_id = ${filterGroupId})`,
      ),
    );
  }

  const result = await db.query.events.findMany({
    where: and(...conditions),
    with: { group: true, creator: true, eventGroups: { with: { group: true } } },
    orderBy: (t, { desc }) => [desc(t.scheduledAt)],
  });

  return c.json<ApiResponse>({ success: true, data: result });
});

// ─── GET /events/:id ────────────────────────────────────────────────────────
// Erişim kontrolü: public veya kullanıcının grubundaki etkinlik
eventsRoute.get("/:id", async (c) => {
  const eventId = c.req.param("id");
  const currentUser = c.get("user");

  const event = await db.query.events.findFirst({
    where: eq(events.id, eventId),
    with: {
      group: true,
      creator: true,
      attendanceRecords: { with: { user: true } },
      materials: { orderBy: (m, { asc }) => [asc(m.sortOrder)] },
      eventGroups: { with: { group: true } },
    },
  });

  if (!event) throw new AppError(404, "Etkinlik bulunamadı");

  // Erişim kontrolü
  if (currentUser.role !== "admin") {
    const targetGroupIds = event.eventGroups.map((eg: any) => eg.groupId);
    if (event.groupId) targetGroupIds.push(event.groupId);

    if (targetGroupIds.length > 0) {
      let userGroupIds: string[];
      if (currentUser.role === "group_leader") {
        userGroupIds = await getLeaderGroupIds(currentUser.id);
      } else {
        userGroupIds = await getUserGroupIds(currentUser.id);
      }

      const hasAccess = targetGroupIds.some((gid: string) => userGroupIds.includes(gid));
      if (!hasAccess) {
        throw new AppError(403, "Bu etkinliğe erişim yetkiniz yok");
      }
    }
    // Public event (no groups) → herkes görebilir
  }

  return c.json<ApiResponse>({ success: true, data: event });
});

// ─── POST /events ───────────────────────────────────────────────────────────
// Admin: herhangi grup + public | Group leader: sadece kendi grubu (public değil)
eventsRoute.post(
  "/",
  requireRole("group_leader", "admin"),
  zValidator("json", createEventSchema),
  async (c) => {
    const body = c.req.valid("json");
    const currentUser = c.get("user");

    // Toplanacak hedef grup ID'leri (legacy groupId + yeni groupIds)
    const targetGroupIds: string[] = [];
    if (body.groupIds) targetGroupIds.push(...body.groupIds);
    if (body.groupId && !targetGroupIds.includes(body.groupId)) {
      targetGroupIds.push(body.groupId);
    }

    // Yetki kontrolü
    if (targetGroupIds.length > 0) {
      for (const gid of targetGroupIds) {
        const group = await db.query.groups.findFirst({
          where: eq(groups.id, gid),
        });
        if (!group) throw new AppError(404, `Grup bulunamadı: ${gid}`);

        if (currentUser.role === "group_leader" && group.leaderId !== currentUser.id) {
          throw new AppError(
            403,
            "Sadece kendi grubunuz için etkinlik oluşturabilirsiniz",
          );
        }
      }
    } else {
      // Public event — sadece admin
      if (currentUser.role !== "admin") {
        throw new AppError(403, "Genel etkinlik sadece admin oluşturabilir");
      }
    }

    const [newEvent] = await db
      .insert(events)
      .values({
        groupId: targetGroupIds.length === 1 ? targetGroupIds[0] : null,
        title: body.title,
        description: body.description ?? null,
        scheduledAt: new Date(body.scheduledAt),
        location: body.location ?? null,
        createdBy: currentUser.id,
      })
      .returning();

    // Birden çok grup seçildiyse join table'a kaydet
    if (targetGroupIds.length > 0) {
      await db.insert(eventGroups).values(
        targetGroupIds.map((gid) => ({
          eventId: newEvent.id,
          groupId: gid,
        })),
      );
    }

    return c.json<ApiResponse>(
      { success: true, data: newEvent, message: "Etkinlik oluşturuldu" },
      201,
    );
  },
);

// ─── PATCH /events/:id ──────────────────────────────────────────────────────
// Admin: herhangi etkinlik | Group leader: sadece oluşturduğu etkinlikler
eventsRoute.patch(
  "/:id",
  requireRole("group_leader", "admin"),
  zValidator("json", updateEventSchema),
  async (c) => {
    const eventId = c.req.param("id");
    const body = c.req.valid("json");
    const currentUser = c.get("user");

    const existing = await db.query.events.findFirst({
      where: eq(events.id, eventId),
    });
    if (!existing) throw new AppError(404, "Etkinlik bulunamadı");

    // Group leader: sadece kendi oluşturduğu etkinlikler
    if (
      currentUser.role === "group_leader" &&
      existing.createdBy !== currentUser.id
    ) {
      throw new AppError(403, "Bu etkinliği güncelleme yetkiniz yok");
    }

    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (body.title !== undefined) updateData.title = body.title;
    if (body.description !== undefined)
      updateData.description = body.description;
    if (body.scheduledAt !== undefined)
      updateData.scheduledAt = new Date(body.scheduledAt);
    if (body.location !== undefined) updateData.location = body.location;

    const [updated] = await db
      .update(events)
      .set(updateData)
      .where(eq(events.id, eventId))
      .returning();

    return c.json<ApiResponse>({ success: true, data: updated });
  },
);

// ─── DELETE /events/:id ─────────────────────────────────────────────────────
// Admin: herhangi etkinlik | Group leader: sadece kendi oluşturduğu etkinlikler
eventsRoute.delete(
  "/:id",
  requireRole("group_leader", "admin"),
  async (c) => {
    const eventId = c.req.param("id");
    const currentUser = c.get("user");

    const existing = await db.query.events.findFirst({
      where: eq(events.id, eventId),
    });
    if (!existing) throw new AppError(404, "Etkinlik bulunamadı");

    // Group leader: sadece kendi oluşturduğu etkinlikler
    if (currentUser.role === "group_leader" && existing.createdBy !== currentUser.id) {
      throw new AppError(403, "Bu etkinliği silme yetkiniz yok");
    }

    await db.delete(events).where(eq(events.id, eventId));

    return c.json<ApiResponse>({ success: true, message: "Etkinlik silindi" });
  },
);

export default eventsRoute;
