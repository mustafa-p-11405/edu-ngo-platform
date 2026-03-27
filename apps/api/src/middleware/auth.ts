import { createMiddleware } from "hono/factory";
import { eq, and, gt } from "drizzle-orm";
import { db, sessions, users } from "db";
import type { UserRole, UserStatus } from "shared";
import { shouldExtendSession, createSessionExpiry } from "../lib/auth";
export type AuthUser = {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    status: UserStatus;
    branchId: number | null;
    sessionId: string;
};
export type AuthVariables = {
    user: AuthUser;
};
export const authMiddleware = createMiddleware<{
    Variables: AuthVariables;
}>(async (c, next) => {
    const authHeader = c.req.header("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return c.json({ success: false, message: "Yetkilendirme gerekli" }, 401);
    }
    const token = authHeader.slice(7);
    const session = await db.query.sessions.findFirst({
        where: and(eq(sessions.token, token), gt(sessions.expiresAt, new Date())),
        with: { user: true },
    });
    if (!session) {
        return c.json({ success: false, message: "Geçersiz veya süresi dolmuş oturum" }, 401);
    }
    const user = session.user;
    if (user.status === "suspended") {
        return c.json({ success: false, message: "Hesabınız askıya alınmıştır" }, 403);
    }
    if (shouldExtendSession(session.expiresAt)) {
        const newExpiry = createSessionExpiry();
        await db
            .update(sessions)
            .set({ expiresAt: newExpiry, updatedAt: new Date() })
            .where(eq(sessions.id, session.id));
    }
    c.set("user", {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        status: user.status,
        branchId: user.branchId,
        sessionId: session.id,
    });
    await next();
});
