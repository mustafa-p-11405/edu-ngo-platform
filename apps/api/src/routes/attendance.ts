import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { eq, and, isNull, inArray } from "drizzle-orm";
import { db, attendance, events, groups, groupMembers } from "db";
import { submitAttendanceSchema } from "shared";
import type { ApiResponse } from "shared";
import { authMiddleware, type AuthVariables } from "../middleware/auth";
import { requireRole } from "../middleware/role-guard";
import { AppError } from "../lib/errors";

const attendanceRoute = new Hono<{ Variables: AuthVariables }>();

attendanceRoute.use("/*", authMiddleware);

// ─── POST /attendance ───────────────────────────────────────────────────────
// Toplu yoklama girişi — Admin: tüm etkinlikler | Group leader: kendi grup etkinlikleri
attendanceRoute.post(
  "/",
  requireRole("group_leader", "admin"),
  zValidator("json", submitAttendanceSchema),
  async (c) => {
    const body = c.req.valid("json");
    const currentUser = c.get("user");

    // Etkinlik var mı?
    const event = await db.query.events.findFirst({
      where: eq(events.id, body.eventId),
      with: { group: true },
    });
    if (!event) throw new AppError(404, "Etkinlik bulunamadı");

    // Group leader yetki kontrolü
    if (currentUser.role === "group_leader") {
      if (event.groupId === null) {
        // Public event — group leader yoklama alamaz
        throw new AppError(403, "Genel etkinlikler için yoklama alma yetkiniz yok");
      }
      if (!event.group || event.group.leaderId !== currentUser.id) {
        throw new AppError(403, "Bu etkinlik için yoklama alma yetkiniz yok");
      }
    }

    // Upsert: varsa güncelle, yoksa ekle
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
  },
);

// ─── GET /attendance/me ─────────────────────────────────────────────────────
// Kullanıcının kendi yoklama kayıtları — herkes kendi kayıtlarını görebilir
attendanceRoute.get("/me", async (c) => {
  const currentUser = c.get("user");

  const records = await db.query.attendance.findMany({
    where: eq(attendance.userId, currentUser.id),
    with: {
      event: { with: { group: true } },
      marker: true,
    },
    orderBy: (t, { desc }) => [desc(t.createdAt)],
  });

  return c.json<ApiResponse>({ success: true, data: records });
});

// ─── GET /attendance?eventId=X ──────────────────────────────────────────────
// Etkinliğe ait yoklama kayıtları — Admin: tüm | Group leader: kendi grup etkinlikleri
attendanceRoute.get("/", requireRole("group_leader", "admin"), async (c) => {
  const eventId = c.req.query("eventId");
  const currentUser = c.get("user");

  if (!eventId) throw new AppError(400, "eventId parametresi gereklidir");

  // Etkinlik var mı?
  const event = await db.query.events.findFirst({
    where: eq(events.id, eventId),
    with: { group: true },
  });
  if (!event) throw new AppError(404, "Etkinlik bulunamadı");

  // Group leader yetki kontrolü
  if (currentUser.role === "group_leader") {
    if (event.groupId === null) {
      throw new AppError(403, "Genel etkinlik yoklamalarına erişim yetkiniz yok");
    }
    if (!event.group || event.group.leaderId !== currentUser.id) {
      throw new AppError(403, "Bu etkinliğin yoklamalarına erişim yetkiniz yok");
    }
  }

  const records = await db.query.attendance.findMany({
    where: eq(attendance.eventId, eventId),
    with: { user: true, marker: true },
  });

  return c.json<ApiResponse>({ success: true, data: records });
});

export default attendanceRoute;
