import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { eq, and } from "drizzle-orm";
import { db, pushTokens } from "db";
import type { ApiResponse } from "shared";
import { authMiddleware, type AuthVariables } from "../middleware/auth";
import { z } from "zod";
const pushTokensRoute = new Hono<{
    Variables: AuthVariables;
}>();
pushTokensRoute.use("/*", authMiddleware);
const registerPushTokenSchema = z.object({
    token: z.string().min(1).max(255),
    platform: z.enum(["ios", "android"]),
});
pushTokensRoute.post("/", zValidator("json", registerPushTokenSchema), async (c) => {
    const { id: userId } = c.get("user");
    const { token, platform } = c.req.valid("json");
    const existing = await db.query.pushTokens.findFirst({
        where: eq(pushTokens.token, token),
    });
    if (existing) {
        await db
            .update(pushTokens)
            .set({ userId, platform, updatedAt: new Date() })
            .where(eq(pushTokens.id, existing.id));
    }
    else {
        await db.insert(pushTokens).values({ userId, token, platform });
    }
    return c.json<ApiResponse>({
        success: true,
        message: "Push token kaydedildi",
    });
});
pushTokensRoute.delete("/", zValidator("json", z.object({ token: z.string() })), async (c) => {
    const { id: userId } = c.get("user");
    const { token } = c.req.valid("json");
    await db
        .delete(pushTokens)
        .where(and(eq(pushTokens.token, token), eq(pushTokens.userId, userId)));
    return c.json<ApiResponse>({
        success: true,
        message: "Push token silindi",
    });
});
export default pushTokensRoute;
