import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { db, materials, events } from "db";
import { createMaterialSchema } from "shared";
import type { ApiResponse } from "shared";
import { authMiddleware, type AuthVariables } from "../middleware/auth";
import { requireRole } from "../middleware/role-guard";
import { AppError } from "../lib/errors";
const materialsRoute = new Hono<{
    Variables: AuthVariables;
}>();
materialsRoute.use("/*", authMiddleware);
materialsRoute.get("/", async (c) => {
    const eventId = c.req.query("eventId");
    if (!eventId)
        throw new AppError(400, "eventId parametresi gereklidir");
    const result = await db.query.materials.findMany({
        where: eq(materials.eventId, eventId),
        with: { uploader: true },
        orderBy: (t, { asc }) => [asc(t.sortOrder)],
    });
    return c.json<ApiResponse>({ success: true, data: result });
});
materialsRoute.post("/", requireRole("group_leader", "admin"), zValidator("json", createMaterialSchema), async (c) => {
    const body = c.req.valid("json");
    const currentUser = c.get("user");
    const event = await db.query.events.findFirst({
        where: eq(events.id, body.eventId),
    });
    if (!event)
        throw new AppError(404, "Etkinlik bulunamadı");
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
    return c.json<ApiResponse>({
        success: true,
        data: newMaterial,
        message: "Materyal eklendi",
    }, 201);
});
materialsRoute.delete("/:id", requireRole("group_leader", "admin"), async (c) => {
    const materialId = c.req.param("id");
    const existing = await db.query.materials.findFirst({
        where: eq(materials.id, materialId),
    });
    if (!existing)
        throw new AppError(404, "Materyal bulunamadı");
    await db.delete(materials).where(eq(materials.id, materialId));
    return c.json<ApiResponse>({
        success: true,
        message: "Materyal silindi",
    });
});
export default materialsRoute;
