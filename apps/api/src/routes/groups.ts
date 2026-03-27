import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { eq, and, isNull, sql } from "drizzle-orm";
import { db, groups, groupMembers, users } from "db";
import { createGroupSchema, updateGroupSchema, addGroupMemberSchema } from "shared";
import type { ApiResponse } from "shared";
import { authMiddleware, type AuthVariables } from "../middleware/auth";
import { requireRole } from "../middleware/role-guard";
import { AppError } from "../lib/errors";
const groupsRoute = new Hono<{
    Variables: AuthVariables;
}>();
groupsRoute.use("/*", authMiddleware);
groupsRoute.get("/", async (c) => {
    const currentUser = c.get("user");
    let result;
    if (currentUser.role === "admin") {
        result = await db.query.groups.findMany({
            with: { branch: true, leader: true },
            orderBy: (t, { desc }) => [desc(t.createdAt)],
        });
    }
    else if (currentUser.role === "group_leader") {
        result = await db.query.groups.findMany({
            where: eq(groups.leaderId, currentUser.id),
            with: { branch: true, leader: true },
            orderBy: (t, { desc }) => [desc(t.createdAt)],
        });
    }
    else {
        const memberships = await db.query.groupMembers.findMany({
            where: and(eq(groupMembers.userId, currentUser.id), isNull(groupMembers.leftAt)),
            with: {
                group: { with: { branch: true, leader: true } },
            },
        });
        result = memberships.map((m) => m.group);
    }
    return c.json<ApiResponse>({ success: true, data: result });
});
groupsRoute.get("/:id", async (c) => {
    const groupId = c.req.param("id");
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
    if (!group)
        throw new AppError(404, "Grup bulunamadı");
    return c.json<ApiResponse>({ success: true, data: group });
});
groupsRoute.post("/", requireRole("admin"), zValidator("json", createGroupSchema), async (c) => {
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
    return c.json<ApiResponse>({
        success: true,
        data: newGroup,
        message: "Grup oluşturuldu",
    }, 201);
});
groupsRoute.patch("/:id", requireRole("admin"), zValidator("json", updateGroupSchema), async (c) => {
    const groupId = c.req.param("id");
    const body = c.req.valid("json");
    const existing = await db.query.groups.findFirst({
        where: eq(groups.id, groupId),
    });
    if (!existing)
        throw new AppError(404, "Grup bulunamadı");
    const [updated] = await db
        .update(groups)
        .set({ ...body, updatedAt: new Date() })
        .where(eq(groups.id, groupId))
        .returning();
    return c.json<ApiResponse>({ success: true, data: updated });
});
groupsRoute.post("/:id/members", requireRole("admin"), zValidator("json", addGroupMemberSchema), async (c) => {
    const groupId = c.req.param("id");
    const { userId } = c.req.valid("json");
    const group = await db.query.groups.findFirst({ where: eq(groups.id, groupId) });
    if (!group)
        throw new AppError(404, "Grup bulunamadı");
    const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
    if (!user)
        throw new AppError(404, "Kullanıcı bulunamadı");
    const existing = await db.query.groupMembers.findFirst({
        where: and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId), isNull(groupMembers.leftAt)),
    });
    if (existing)
        throw new AppError(409, "Kullanıcı zaten bu grubun üyesi");
    const [member] = await db
        .insert(groupMembers)
        .values({ groupId, userId })
        .returning();
    return c.json<ApiResponse>({
        success: true,
        data: member,
        message: "Üye gruba eklendi",
    }, 201);
});
groupsRoute.delete("/:id/members/:userId", requireRole("admin"), async (c) => {
    const groupId = c.req.param("id");
    const userId = c.req.param("userId");
    const membership = await db.query.groupMembers.findFirst({
        where: and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId), isNull(groupMembers.leftAt)),
    });
    if (!membership)
        throw new AppError(404, "Aktif üyelik bulunamadı");
    await db
        .update(groupMembers)
        .set({ leftAt: new Date() })
        .where(eq(groupMembers.id, membership.id));
    return c.json<ApiResponse>({
        success: true,
        message: "Üye gruptan çıkarıldı",
    });
});
export default groupsRoute;
