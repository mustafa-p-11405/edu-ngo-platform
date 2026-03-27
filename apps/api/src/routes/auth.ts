import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { db, users, sessions } from "db";
import { registerSchema, loginSchema } from "shared";
import type { ApiResponse, LoginResponse, UserInfo, SessionInfo } from "shared";
import { hashPassword, verifyPassword, generateSessionToken, createSessionExpiry, } from "../lib/auth";
import { AppError } from "../lib/errors";
import { authMiddleware, type AuthVariables } from "../middleware/auth";
import { requireRole } from "../middleware/role-guard";
const auth = new Hono();
auth.post("/register", zValidator("json", registerSchema), async (c) => {
    const body = c.req.valid("json");
    const existingUser = await db.query.users.findFirst({
        where: eq(users.email, body.email),
    });
    if (existingUser) {
        throw new AppError(409, "Bu e-posta adresi zaten kayıtlı");
    }
    const passwordHash = await hashPassword(body.password);
    const [newUser] = await db
        .insert(users)
        .values({
        email: body.email,
        passwordHash,
        firstName: body.firstName,
        lastName: body.lastName,
        phone: body.phone ?? null,
        school: body.school ?? null,
        gradeLevel: body.gradeLevel ?? null,
        role: "student",
        status: "pending",
    })
        .returning();
    const userInfo = toUserInfo(newUser);
    const response: ApiResponse<UserInfo> = {
        success: true,
        data: userInfo,
        message: "Kayıt başarılı. Hesabınız yönetici onayı beklemektedir.",
    };
    return c.json(response, 201);
});
auth.post("/login", zValidator("json", loginSchema), async (c) => {
    const { email, password } = c.req.valid("json");
    const user = await db.query.users.findFirst({
        where: eq(users.email, email),
    });
    if (!user) {
        throw new AppError(401, "E-posta veya şifre hatalı");
    }
    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
        throw new AppError(401, "E-posta veya şifre hatalı");
    }
    if (user.status === "pending") {
        throw new AppError(403, "Hesabınız henüz onaylanmamıştır. Lütfen yöneticinize başvurun.");
    }
    if (user.status === "suspended") {
        throw new AppError(403, "Hesabınız askıya alınmıştır.");
    }
    const token = generateSessionToken();
    const expiresAt = createSessionExpiry();
    const [session] = await db
        .insert(sessions)
        .values({
        userId: user.id,
        token,
        expiresAt,
        ipAddress: c.req.header("x-forwarded-for") || c.req.header("x-real-ip") || null,
        userAgent: c.req.header("user-agent") || null,
    })
        .returning();
    const response: ApiResponse<LoginResponse> = {
        success: true,
        data: {
            user: toUserInfo(user),
            session: toSessionInfo(session),
        },
    };
    return c.json(response);
});
const logoutRoute = new Hono<{
    Variables: AuthVariables;
}>();
logoutRoute.use(authMiddleware);
logoutRoute.post("/", async (c) => {
    const { sessionId } = c.get("user");
    await db.delete(sessions).where(eq(sessions.id, sessionId));
    const response: ApiResponse = {
        success: true,
        message: "Başarıyla çıkış yapıldı",
    };
    return c.json(response);
});
auth.route("/logout", logoutRoute);
const logoutAllRoute = new Hono<{
    Variables: AuthVariables;
}>();
logoutAllRoute.use(authMiddleware);
logoutAllRoute.post("/", async (c) => {
    const { id: userId } = c.get("user");
    const result = await db
        .delete(sessions)
        .where(eq(sessions.userId, userId))
        .returning();
    const response: ApiResponse<{
        revokedCount: number;
    }> = {
        success: true,
        data: { revokedCount: result.length },
        message: `${result.length} oturum sonlandırıldı`,
    };
    return c.json(response);
});
auth.route("/logout-all", logoutAllRoute);
const sessionsRoute = new Hono<{
    Variables: AuthVariables;
}>();
sessionsRoute.use(authMiddleware);
sessionsRoute.get("/", async (c) => {
    const { id: userId, sessionId: currentSessionId } = c.get("user");
    const userSessions = await db.query.sessions.findMany({
        where: eq(sessions.userId, userId),
        orderBy: (s, { desc }) => [desc(s.createdAt)],
    });
    const response: ApiResponse<Array<SessionInfo & {
        isCurrent: boolean;
    }>> = {
        success: true,
        data: userSessions.map((s) => ({
            ...toSessionInfo(s),
            isCurrent: s.id === currentSessionId,
        })),
    };
    return c.json(response);
});
auth.route("/sessions", sessionsRoute);
const revokeSessionRoute = new Hono<{
    Variables: AuthVariables;
}>();
revokeSessionRoute.use(authMiddleware);
revokeSessionRoute.delete("/:id", async (c) => {
    const targetSessionId = c.req.param("id");
    const currentUser = c.get("user");
    const targetSession = await db.query.sessions.findFirst({
        where: eq(sessions.id, targetSessionId),
    });
    if (!targetSession) {
        throw new AppError(404, "Oturum bulunamadı");
    }
    if (targetSession.userId !== currentUser.id && currentUser.role !== "admin") {
        throw new AppError(403, "Bu oturumu sonlandırma yetkiniz yok");
    }
    await db.delete(sessions).where(eq(sessions.id, targetSessionId));
    const response: ApiResponse = {
        success: true,
        message: "Oturum sonlandırıldı",
    };
    return c.json(response);
});
auth.route("/sessions", revokeSessionRoute);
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
function toSessionInfo(session: typeof sessions.$inferSelect): SessionInfo {
    return {
        id: session.id,
        token: session.token,
        expiresAt: session.expiresAt.toISOString(),
        ipAddress: session.ipAddress,
        userAgent: session.userAgent,
        createdAt: session.createdAt.toISOString(),
    };
}
export default auth;
