import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { db, cities } from "db";
import { createCitySchema, updateCitySchema } from "shared";
import type { ApiResponse } from "shared";
import { authMiddleware, type AuthVariables } from "../middleware/auth";
import { requireRole } from "../middleware/role-guard";
import { AppError } from "../lib/errors";

const citiesRoute = new Hono<{ Variables: AuthVariables }>();

// ─── GET /cities ────────────────────────────────────────────────────────────
// Herkese açık — kayıt akışı için gerekli
citiesRoute.get("/", async (c) => {
  const allCities = await db.query.cities.findMany({
    orderBy: (t, { asc }) => [asc(t.name)],
  });

  return c.json<ApiResponse>({ success: true, data: allCities });
});

// ─── Auth gerektiren rotalar ────────────────────────────────────────────────
const adminCitiesRoute = new Hono<{ Variables: AuthVariables }>();
adminCitiesRoute.use("/*", authMiddleware);

// ─── POST /cities ───────────────────────────────────────────────────────────
adminCitiesRoute.post(
  "/",
  requireRole("admin"),
  zValidator("json", createCitySchema),
  async (c) => {
    const { name } = c.req.valid("json");

    // Benzersizlik kontrolü
    const existing = await db.query.cities.findFirst({
      where: eq(cities.name, name),
    });
    if (existing) throw new AppError(409, "Bu şehir zaten mevcut");

    const [newCity] = await db
      .insert(cities)
      .values({ name })
      .returning();

    return c.json<ApiResponse>(
      { success: true, data: newCity, message: "Şehir oluşturuldu" },
      201,
    );
  },
);

// ─── PATCH /cities/:id ──────────────────────────────────────────────────────
adminCitiesRoute.patch(
  "/:id",
  requireRole("admin"),
  zValidator("json", updateCitySchema),
  async (c) => {
    const cityId = Number(c.req.param("id"));
    const body = c.req.valid("json");

    const existing = await db.query.cities.findFirst({
      where: eq(cities.id, cityId),
    });
    if (!existing) throw new AppError(404, "Şehir bulunamadı");

    const [updated] = await db
      .update(cities)
      .set(body)
      .where(eq(cities.id, cityId))
      .returning();

    return c.json<ApiResponse>({ success: true, data: updated });
  },
);

// ─── DELETE /cities/:id ─────────────────────────────────────────────────────
adminCitiesRoute.delete("/:id", requireRole("admin"), async (c) => {
  const cityId = Number(c.req.param("id"));

  const existing = await db.query.cities.findFirst({
    where: eq(cities.id, cityId),
  });
  if (!existing) throw new AppError(404, "Şehir bulunamadı");

  await db.delete(cities).where(eq(cities.id, cityId));

  return c.json<ApiResponse>({ success: true, message: "Şehir silindi" });
});

citiesRoute.route("/", adminCitiesRoute);

export default citiesRoute;
