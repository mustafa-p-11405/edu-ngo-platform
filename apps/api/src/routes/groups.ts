import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { eq, and, isNull, ne, notInArray } from "drizzle-orm";
import { db, groups, groupMembers, users } from "db";
import {
  createGroupSchema,
  updateGroupSchema,
  addGroupMemberSchema,
} from "shared";
import type { ApiResponse } from "shared";
import { authMiddleware, type AuthVariables } from "../middleware/auth";
import { requireRole } from "../middleware/role-guard";
import { AppError } from "../lib/errors";

const groupsRoute = new Hono<{ Variables: AuthVariables }>();

groupsRoute.use("/*", authMiddleware);

// ─── GET /groups ────────────────────────────────────────────────────────────
// Admin: tüm gruplar | Group leader: liderlik ettiği gruplar | Student: üyesi olduğu gruplar
groupsRoute.get("/", async (c) => {
  const currentUser = c.get("user");

  if (currentUser.role === "admin") {
    const result = await db.query.groups.findMany({
      with: { branch: true, leader: true },
      orderBy: (t, { desc }) => [desc(t.createdAt)],
    });
    return c.json<ApiResponse>({ success: true, data: result });
  }

  if (currentUser.role === "group_leader") {
    const result = await db.query.groups.findMany({
      where: eq(groups.leaderId, currentUser.id),
      with: { branch: true, leader: true },
      orderBy: (t, { desc }) => [desc(t.createdAt)],
    });
    return c.json<ApiResponse>({ success: true, data: result });
  }

  // Student: üyesi olduğu gruplar
  const memberships = await db.query.groupMembers.findMany({
    where: and(
      eq(groupMembers.userId, currentUser.id),
      isNull(groupMembers.leftAt),
    ),
    with: {
      group: { with: { branch: true, leader: true } },
    },
  });

  return c.json<ApiResponse>({
    success: true,
    data: memberships.map((m) => m.group),
  });
});

// ─── GET /groups/:id ────────────────────────────────────────────────────────
// Admin: herhangi bir grup | Leader: kendi grubu | Student: üyesi olduğu grup
groupsRoute.get("/:id", async (c) => {
  const groupId = c.req.param("id");
  const currentUser = c.get("user");

  const group = await db.query.groups.findFirst({
    where: eq(groups.id, groupId),
    with: {
      branch: true,
      leader: true,
      members: {
        where: isNull(groupMembers.leftAt),
        with: { user: true },
      },
    },
  });

  if (!group) throw new AppError(404, "Grup bulunamadı");

  // Yetki kontrolü
  if (currentUser.role !== "admin") {
    if (currentUser.role === "group_leader") {
      if (group.leaderId !== currentUser.id) {
        throw new AppError(403, "Bu gruba erişim yetkiniz yok");
      }
    } else {
      // Student: üye mi?
      const isMember = group.members.some((m) => m.userId === currentUser.id);
      if (!isMember) {
        throw new AppError(403, "Bu gruba erişim yetkiniz yok");
      }
    }
  }

  return c.json<ApiResponse>({ success: true, data: group });
});

// ─── POST /groups (admin) ───────────────────────────────────────────────────
groupsRoute.post(
  "/",
  requireRole("admin"),
  zValidator("json", createGroupSchema),
  async (c) => {
    const body = c.req.valid("json");

    const [newGroup] = await db
      .insert(groups)
      .values({
        name: body.name,
        description: body.description ?? null,
        branchId: body.branchId,
        leaderId: body.leaderId ?? null,
      })
      .returning();

    return c.json<ApiResponse>(
      { success: true, data: newGroup, message: "Grup oluşturuldu" },
      201,
    );
  },
);

// ─── PATCH /groups/:id (admin) ──────────────────────────────────────────────
groupsRoute.patch(
  "/:id",
  requireRole("admin"),
  zValidator("json", updateGroupSchema),
  async (c) => {
    const groupId = c.req.param("id");
    const body = c.req.valid("json");

    const existing = await db.query.groups.findFirst({
      where: eq(groups.id, groupId),
    });
    if (!existing) throw new AppError(404, "Grup bulunamadı");

    const [updated] = await db
      .update(groups)
      .set({ ...body, updatedAt: new Date() })
      .where(eq(groups.id, groupId))
      .returning();

    return c.json<ApiResponse>({ success: true, data: updated });
  },
);

// ─── GET /groups/:id/eligible-users ─────────────────────────────────────────
// Gruba eklenebilecek kullanıcıları getir (aynı şube, aktif, henüz üye olmayan)
// Admin ve group leader (kendi grubu) erişebilir
groupsRoute.get("/:id/eligible-users", requireRole("group_leader", "admin"), async (c) => {
  const groupId = c.req.param("id");
  const currentUser = c.get("user");

  const group = await db.query.groups.findFirst({
    where: eq(groups.id, groupId),
  });
  if (!group) throw new AppError(404, "Grup bulunamadı");

  // Group leader: sadece kendi grubu
  if (currentUser.role === "group_leader" && group.leaderId !== currentUser.id) {
    throw new AppError(403, "Bu gruba üye ekleme yetkiniz yok");
  }

  // Mevcut aktif üyeleri bul
  const currentMembers = await db.query.groupMembers.findMany({
    where: and(
      eq(groupMembers.groupId, groupId),
      isNull(groupMembers.leftAt),
    ),
  });
  const memberUserIds = currentMembers.map((m) => m.userId);

  // Aynı şubedeki aktif kullanıcılar (mevcut üyeler hariç)
  const conditions = [
    eq(users.branchId, group.branchId),
    eq(users.status, "active"),
  ];
  if (memberUserIds.length > 0) {
    conditions.push(notInArray(users.id, memberUserIds));
  }

  const eligibleUsers = await db.query.users.findMany({
    where: and(...conditions),
    orderBy: (t, { asc }) => [asc(t.firstName), asc(t.lastName)],
  });

  return c.json<ApiResponse>({ success: true, data: eligibleUsers });
});

// ─── POST /groups/:id/members ───────────────────────────────────────────────
// Admin: herhangi gruba | Group leader: kendi grubuna (aynı şube kontrolü)
groupsRoute.post(
  "/:id/members",
  requireRole("group_leader", "admin"),
  zValidator("json", addGroupMemberSchema),
  async (c) => {
    const groupId = c.req.param("id");
    const { userId } = c.req.valid("json");
    const currentUser = c.get("user");

    // Grup var mı?
    const group = await db.query.groups.findFirst({
      where: eq(groups.id, groupId),
    });
    if (!group) throw new AppError(404, "Grup bulunamadı");

    // Group leader: sadece kendi grubu
    if (currentUser.role === "group_leader" && group.leaderId !== currentUser.id) {
      throw new AppError(403, "Bu gruba üye ekleme yetkiniz yok");
    }

    // Kullanıcı var mı?
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
    });
    if (!user) throw new AppError(404, "Kullanıcı bulunamadı");

    // Group leader: kullanıcı aynı şubede mi?
    if (currentUser.role === "group_leader" && user.branchId !== group.branchId) {
      throw new AppError(403, "Sadece grubunuzla aynı şubedeki kullanıcıları ekleyebilirsiniz");
    }

    // Zaten aktif üye mi?
    const existing = await db.query.groupMembers.findFirst({
      where: and(
        eq(groupMembers.groupId, groupId),
        eq(groupMembers.userId, userId),
        isNull(groupMembers.leftAt),
      ),
    });
    if (existing) throw new AppError(409, "Kullanıcı zaten bu grubun üyesi");

    const [member] = await db
      .insert(groupMembers)
      .values({ groupId, userId })
      .returning();

    return c.json<ApiResponse>(
      { success: true, data: member, message: "Üye gruba eklendi" },
      201,
    );
  },
);

// ─── DELETE /groups/:id/members/:userId ─────────────────────────────────────
// Soft delete: Admin herhangi gruptan | Group leader kendi grubundan
groupsRoute.delete(
  "/:id/members/:userId",
  requireRole("group_leader", "admin"),
  async (c) => {
    const groupId = c.req.param("id");
    const userId = c.req.param("userId");
    const currentUser = c.get("user");

    // Grup var mı?
    const group = await db.query.groups.findFirst({
      where: eq(groups.id, groupId),
    });
    if (!group) throw new AppError(404, "Grup bulunamadı");

    // Group leader: sadece kendi grubu
    if (currentUser.role === "group_leader" && group.leaderId !== currentUser.id) {
      throw new AppError(403, "Bu gruptan üye çıkarma yetkiniz yok");
    }

    const membership = await db.query.groupMembers.findFirst({
      where: and(
        eq(groupMembers.groupId, groupId),
        eq(groupMembers.userId, userId),
        isNull(groupMembers.leftAt),
      ),
    });

    if (!membership) throw new AppError(404, "Aktif üyelik bulunamadı");

    // Soft delete
    await db
      .update(groupMembers)
      .set({ leftAt: new Date() })
      .where(eq(groupMembers.id, membership.id));

    return c.json<ApiResponse>({
      success: true,
      message: "Üye gruptan çıkarıldı",
    });
  },
);

export default groupsRoute;
