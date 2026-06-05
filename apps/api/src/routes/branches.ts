import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { db, branches, cities } from "db";
import { createBranchSchema, updateBranchSchema } from "shared";
import type { ApiResponse } from "shared";
import { authMiddleware, type AuthVariables } from "../middleware/auth";
import { requireRole } from "../middleware/role-guard";
import { AppError } from "../lib/errors";

const branchesRoute = new Hono<{ Variables: AuthVariables }>();

// ─── GET /branches ──────────────────────────────────────────────────────────
// Herkese açık — kayıt akışı için gerekli
branchesRoute.get("/", async (c) => {
  const cityId = c.req.query("cityId");

  const allBranches = await db.query.branches.findMany({
    ...(cityId ? { where: eq(branches.cityId, Number(cityId)) } : {}),
    with: { city: true },
    orderBy: (t, { asc }) => [asc(t.name)],
  });

  return c.json<ApiResponse>({ success: true, data: allBranches });
});

// ─── Auth gerektiren rotalar ────────────────────────────────────────────────
const adminBranchesRoute = new Hono<{ Variables: AuthVariables }>();
adminBranchesRoute.use("/*", authMiddleware);

// ─── POST /branches ─────────────────────────────────────────────────────────
adminBranchesRoute.post(
  "/",
  requireRole("admin"),
  zValidator("json", createBranchSchema),
  async (c) => {
    const body = c.req.valid("json");

    // Şehir var mı?
    const city = await db.query.cities.findFirst({
      where: eq(cities.id, body.cityId),
    });
    if (!city) throw new AppError(404, "Şehir bulunamadı");

    const [newBranch] = await db
      .insert(branches)
      .values({ name: body.name, cityId: body.cityId })
      .returning();

    return c.json<ApiResponse>(
      { success: true, data: newBranch, message: "Şube oluşturuldu" },
      201,
    );
  },
);

// ─── PATCH /branches/:id ────────────────────────────────────────────────────
adminBranchesRoute.patch(
  "/:id",
  requireRole("admin"),
  zValidator("json", updateBranchSchema),
  async (c) => {
    const branchId = Number(c.req.param("id"));
    const body = c.req.valid("json");

    const existing = await db.query.branches.findFirst({
      where: eq(branches.id, branchId),
    });
    if (!existing) throw new AppError(404, "Şube bulunamadı");

    const [updated] = await db
      .update(branches)
      .set(body)
      .where(eq(branches.id, branchId))
      .returning();

    return c.json<ApiResponse>({ success: true, data: updated });
  },
);

// ─── DELETE /branches/:id ───────────────────────────────────────────────────
adminBranchesRoute.delete("/:id", requireRole("admin"), async (c) => {
  const branchId = Number(c.req.param("id"));

  const existing = await db.query.branches.findFirst({
    where: eq(branches.id, branchId),
  });
  if (!existing) throw new AppError(404, "Şube bulunamadı");

  await db.delete(branches).where(eq(branches.id, branchId));

  return c.json<ApiResponse>({ success: true, message: "Şube silindi" });
});

branchesRoute.route("/", adminBranchesRoute);

export default branchesRoute;
