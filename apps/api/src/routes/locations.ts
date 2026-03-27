import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { db, cities, branches } from "db";
import type { ApiResponse } from "shared";
const locations = new Hono();
locations.get("/cities", async (c) => {
    const allCities = await db.query.cities.findMany({
        orderBy: (t, { asc }) => [asc(t.name)],
    });
    return c.json<ApiResponse>({ success: true, data: allCities });
});
locations.get("/branches", async (c) => {
    const cityId = c.req.query("cityId");
    const allBranches = await db.query.branches.findMany({
        ...(cityId ? { where: eq(branches.cityId, Number(cityId)) } : {}),
        with: { city: true },
        orderBy: (t, { asc }) => [asc(t.name)],
    });
    return c.json<ApiResponse>({ success: true, data: allBranches });
});
export default locations;
