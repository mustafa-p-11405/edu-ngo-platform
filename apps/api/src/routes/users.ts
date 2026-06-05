import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { eq, and } from "drizzle-orm";
import { db, users, sessions } from "db";
import { updateProfileSchema, updateUserStatusSchema } from "shared";
import type { ApiResponse, UserInfo } from "shared";
import { authMiddleware, type AuthVariables } from "../middleware/auth";
import { requireRole } from "../middleware/role-guard";
import { AppError } from "../lib/errors";
import { z } from "zod";

const usersRoute = new Hono<{ Variables: AuthVariables }>();

usersRoute.use("/*", authMiddleware);

// ─── GET /users/me ──────────────────────────────────────────────────────────
// Kendi profil bilgilerini getir
usersRoute.get("/me", async (c) => {
  const { id: userId } = c.get("user");

  const user = await db.query.users.findFirst({
    where: eq(users.id, userId),
    with: { branch: true },
  });
  if (!user) {
    throw new AppError(404, "Kullanıcı bulunamadı");
  }

  return c.json<ApiResponse<UserInfo>>({ success: true, data: toUserInfo(user) });
});

// ─── PATCH /users/me ────────────────────────────────────────────────────────
// Kendi profilini güncelle
usersRoute.patch("/me", zValidator("json", updateProfileSchema), async (c) => {
  const { id: userId } = c.get("user");
  const body = c.req.valid("json");

  const [updated] = await db
    .update(users)
    .set({ ...body, updatedAt: new Date() })
    .where(eq(users.id, userId))
    .returning();

  return c.json<ApiResponse<UserInfo>>({ success: true, data: toUserInfo(updated) });
});

// ─── GET /users (admin) ─────────────────────────────────────────────────────
// Tüm kullanıcıları listele (admin-only, DB-level filtreleme)
usersRoute.get("/", requireRole("admin"), async (c) => {
  const status = c.req.query("status") as "pending" | "active" | "suspended" | undefined;
  const role = c.req.query("role") as "student" | "group_leader" | "admin" | undefined;
  const branchId = c.req.query("branchId");

  // DB-level filtreleme
  const conditions = [];
  if (status) conditions.push(eq(users.status, status));
  if (role) conditions.push(eq(users.role, role));
  if (branchId) conditions.push(eq(users.branchId, Number(branchId)));

  const result = await db.query.users.findMany({
    where: conditions.length > 0 ? and(...conditions) : undefined,
    with: { branch: true },
    orderBy: (t, { desc }) => [desc(t.createdAt)],
  });

  return c.json<ApiResponse>({
    success: true,
    data: result.map(toUserInfo),
  });
});

// ─── GET /users/:id (admin) ─────────────────────────────────────────────────
// Belirli bir kullanıcının detaylarını getir (admin-only)
usersRoute.get("/:id", requireRole("admin"), async (c) => {
  const targetId = c.req.param("id");

  const user = await db.query.users.findFirst({
    where: eq(users.id, targetId),
    with: { branch: true },
  });
  if (!user) throw new AppError(404, "Kullanıcı bulunamadı");

  return c.json<ApiResponse<UserInfo>>({ success: true, data: toUserInfo(user) });
});

// ─── PATCH /users/:id/status (admin) ────────────────────────────────────────
// Kullanıcı durumunu güncelle (onayla / askıya al)
usersRoute.patch(
  "/:id/status",
  requireRole("admin"),
  zValidator("json", updateUserStatusSchema),
  async (c) => {
    const targetId = c.req.param("id");
    const { status } = c.req.valid("json");

    const existing = await db.query.users.findFirst({ where: eq(users.id, targetId) });
    if (!existing) throw new AppError(404, "Kullanıcı bulunamadı");

    const [updated] = await db
      .update(users)
      .set({ status, updatedAt: new Date() })
      .where(eq(users.id, targetId))
      .returning();

    // Askıya alınan kullanıcının tüm oturumlarını sil
    if (status === "suspended") {
      await db.delete(sessions).where(eq(sessions.userId, targetId));
    }

    return c.json<ApiResponse<UserInfo>>({
      success: true,
      data: toUserInfo(updated),
      message: status === "active" ? "Hesap onaylandı" : "Hesap askıya alındı",
    });
  },
);

// ─── PATCH /users/:id/role (admin) ──────────────────────────────────────────
// Kullanıcı rolünü güncelle
const updateRoleSchema = z.object({
  role: z.enum(["student", "group_leader", "admin"]),
});

usersRoute.patch(
  "/:id/role",
  requireRole("admin"),
  zValidator("json", updateRoleSchema),
  async (c) => {
    const targetId = c.req.param("id");
    const { role } = c.req.valid("json");

    const existing = await db.query.users.findFirst({ where: eq(users.id, targetId) });
    if (!existing) throw new AppError(404, "Kullanıcı bulunamadı");

    const [updated] = await db
      .update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, targetId))
      .returning();

    return c.json<ApiResponse<UserInfo>>({
      success: true,
      data: toUserInfo(updated),
      message: "Kullanıcı rolü güncellendi",
    });
  },
);

// ─── PATCH /users/:id/branch (admin) ────────────────────────────────────────
// Kullanıcı şubesini güncelle
const updateBranchSchema = z.object({
  branchId: z.number().int().positive().nullable(),
});

usersRoute.patch(
  "/:id/branch",
  requireRole("admin"),
  zValidator("json", updateBranchSchema),
  async (c) => {
    const targetId = c.req.param("id");
    const { branchId } = c.req.valid("json");

    const existing = await db.query.users.findFirst({ where: eq(users.id, targetId) });
    if (!existing) throw new AppError(404, "Kullanıcı bulunamadı");

    const [updated] = await db
      .update(users)
      .set({ branchId, updatedAt: new Date() })
      .where(eq(users.id, targetId))
      .returning();

    return c.json<ApiResponse<UserInfo>>({
      success: true,
      data: toUserInfo(updated),
      message: "Kullanıcının şubesi güncellendi",
    });
  },
);

// ─── Yardımcı ───────────────────────────────────────────────────────────────
function toUserInfo(user: typeof users.$inferSelect): UserInfo {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phoneNumber: user.phoneNumber,
    role: user.role,
    status: user.status,
    school: user.school,
    gradeLevel: user.gradeLevel,
    branchId: user.branchId,
    image: user.image,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export default usersRoute;
