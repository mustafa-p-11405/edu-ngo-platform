import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { db, users, sessions } from "db";
import { updateProfileSchema, updateUserStatusSchema } from "shared";
import type { ApiResponse, UserInfo } from "shared";
import { authMiddleware, type AuthVariables } from "../middleware/auth";
import { requireRole } from "../middleware/role-guard";
import { AppError } from "../lib/errors";
import { z } from "zod";
const usersRoute = new Hono<{
    Variables: AuthVariables;
}>();
usersRoute.use("/*", authMiddleware);
usersRoute.get("/me", async (c) => {
    const { id: userId } = c.get("user");
    const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
    if (!user)
        return c.json<ApiResponse>({ success: false, message: "Kullanıcı bulunamadı" }, 404);
    return c.json<ApiResponse<UserInfo>>({ success: true, data: toUserInfo(user) });
});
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
usersRoute.get("/", requireRole("admin"), async (c) => {
    const status = c.req.query("status") as "pending" | "active" | "suspended" | undefined;
    const role = c.req.query("role") as "student" | "group_leader" | "admin" | undefined;
    const branchId = c.req.query("branchId");
    let query = db.query.users.findMany({
        with: { branch: true },
        orderBy: (t, { desc }) => [desc(t.createdAt)],
    });
    const allUsers = await db.query.users.findMany({
        with: { branch: true },
        orderBy: (t, { desc }) => [desc(t.createdAt)],
    });
    const filtered = allUsers.filter((u) => {
        if (status && u.status !== status)
            return false;
        if (role && u.role !== role)
            return false;
        if (branchId && u.branchId !== Number(branchId))
            return false;
        return true;
    });
    return c.json<ApiResponse>({
        success: true,
        data: filtered.map(toUserInfo),
    });
});
usersRoute.patch("/:id/status", requireRole("admin"), zValidator("json", updateUserStatusSchema), async (c) => {
    const targetId = c.req.param("id");
    const { status } = c.req.valid("json");
    const existing = await db.query.users.findFirst({ where: eq(users.id, targetId) });
    if (!existing)
        throw new AppError(404, "Kullanıcı bulunamadı");
    const [updated] = await db
        .update(users)
        .set({ status, updatedAt: new Date() })
        .where(eq(users.id, targetId))
        .returning();
    if (status === "suspended") {
        await db.delete(sessions).where(eq(sessions.userId, targetId));
    }
    return c.json<ApiResponse<UserInfo>>({
        success: true,
        data: toUserInfo(updated),
        message: status === "active" ? "Hesap onaylandı" : "Hesap askıya alındı",
    });
});
const updateBranchSchema = z.object({
    branchId: z.number().int().positive().nullable(),
});
usersRoute.patch("/:id/branch", requireRole("admin"), zValidator("json", updateBranchSchema), async (c) => {
    const targetId = c.req.param("id");
    const { branchId } = c.req.valid("json");
    const existing = await db.query.users.findFirst({ where: eq(users.id, targetId) });
    if (!existing)
        throw new AppError(404, "Kullanıcı bulunamadı");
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
});
function toUserInfo(user: typeof users.$inferSelect): UserInfo {
    return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
        status: user.status,
        school: user.school,
        gradeLevel: user.gradeLevel,
        branchId: user.branchId,
        profileImageUrl: user.profileImageUrl,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
    };
}
export default usersRoute;
