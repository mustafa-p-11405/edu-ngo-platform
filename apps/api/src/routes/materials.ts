import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { eq, and, isNull, inArray } from "drizzle-orm";
import { db, materials, events, groups, groupMembers } from "db";
import { createMaterialSchema } from "shared";
import type { ApiResponse } from "shared";
import { authMiddleware, type AuthVariables } from "../middleware/auth";
import { requireRole } from "../middleware/role-guard";
import { AppError } from "../lib/errors";

const materialsRoute = new Hono<{ Variables: AuthVariables }>();

materialsRoute.use("/*", authMiddleware);

// ─── Yardımcı: kullanıcının etkinliğe erişimi var mı? ──────────────────────
async function canAccessEvent(
  userId: string,
  role: string,
  eventGroupId: string | null,
): Promise<boolean> {
  // Admin her şeye erişir
  if (role === "admin") return true;

  // Public event → herkes erişir
  if (eventGroupId === null) return true;

  if (role === "group_leader") {
    // Liderlik ettiği grupta mı?
    const group = await db.query.groups.findFirst({
      where: eq(groups.id, eventGroupId),
    });
    return group?.leaderId === userId;
  }

  // Student: üyesi olduğu grupta mı?
  const membership = await db.query.groupMembers.findFirst({
    where: and(
      eq(groupMembers.groupId, eventGroupId),
      eq(groupMembers.userId, userId),
      isNull(groupMembers.leftAt),
    ),
  });
  return !!membership;
}

// ─── Yardımcı: group leader'ın etkinliğe yazma erişimi var mı? ──────────────
async function canLeaderWriteEvent(
  userId: string,
  eventGroupId: string | null,
): Promise<boolean> {
  // Public event → group leader yazamaz
  if (eventGroupId === null) return false;

  const group = await db.query.groups.findFirst({
    where: eq(groups.id, eventGroupId),
  });
  return group?.leaderId === userId;
}

// ─── GET /materials?eventId=X ───────────────────────────────────────────────
// Erişim kontrolü: etkinliğe erişim varsa materyalleri görebilir
materialsRoute.get("/", async (c) => {
  const eventId = c.req.query("eventId");
  const currentUser = c.get("user");

  if (!eventId) throw new AppError(400, "eventId parametresi gereklidir");

  // Etkinlik var mı?
  const event = await db.query.events.findFirst({
    where: eq(events.id, eventId),
  });
  if (!event) throw new AppError(404, "Etkinlik bulunamadı");

  // Erişim kontrolü
  const hasAccess = await canAccessEvent(currentUser.id, currentUser.role, event.groupId);
  if (!hasAccess) {
    throw new AppError(403, "Bu etkinliğin materyallerine erişim yetkiniz yok");
  }

  const result = await db.query.materials.findMany({
    where: eq(materials.eventId, eventId),
    with: { uploader: true },
    orderBy: (t, { asc }) => [asc(t.sortOrder)],
  });

  return c.json<ApiResponse>({ success: true, data: result });
});

// ─── POST /materials ────────────────────────────────────────────────────────
// Admin: herhangi etkinliğe | Group leader: kendi grup etkinliklerine
materialsRoute.post(
  "/",
  requireRole("group_leader", "admin"),
  zValidator("json", createMaterialSchema),
  async (c) => {
    const body = c.req.valid("json");
    const currentUser = c.get("user");

    // Etkinlik var mı?
    const event = await db.query.events.findFirst({
      where: eq(events.id, body.eventId),
    });
    if (!event) throw new AppError(404, "Etkinlik bulunamadı");

    // Group leader: kendi grubunun etkinliğine mi?
    if (currentUser.role === "group_leader") {
      const canWrite = await canLeaderWriteEvent(currentUser.id, event.groupId);
      if (!canWrite) {
        throw new AppError(403, "Bu etkinliğe materyal ekleme yetkiniz yok");
      }
    }

    const [newMaterial] = await db
      .insert(materials)
      .values({
        eventId: body.eventId,
        title: body.title,
        type: body.type,
        fileUrl: body.fileUrl ?? null,
        content: body.content ?? null,
        sortOrder: body.sortOrder ?? 0,
        uploadedBy: currentUser.id,
      })
      .returning();

    return c.json<ApiResponse>(
      { success: true, data: newMaterial, message: "Materyal eklendi" },
      201,
    );
  },
);

// ─── DELETE /materials/:id ──────────────────────────────────────────────────
// Admin: herhangi materyal | Group leader: kendi grup etkinliklerindeki materyaller
materialsRoute.delete(
  "/:id",
  requireRole("group_leader", "admin"),
  async (c) => {
    const materialId = c.req.param("id");
    const currentUser = c.get("user");

    const existing = await db.query.materials.findFirst({
      where: eq(materials.id, materialId),
      with: { event: true },
    });
    if (!existing) throw new AppError(404, "Materyal bulunamadı");

    // Group leader: kendi grubunun etkinliğinde mi?
    if (currentUser.role === "group_leader") {
      const canWrite = await canLeaderWriteEvent(currentUser.id, existing.event.groupId);
      if (!canWrite) {
        throw new AppError(403, "Bu materyali silme yetkiniz yok");
      }
    }

    await db.delete(materials).where(eq(materials.id, materialId));

    return c.json<ApiResponse>({ success: true, message: "Materyal silindi" });
  },
);

export default materialsRoute;
