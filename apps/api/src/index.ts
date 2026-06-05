import "dotenv/config";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { errorHandler } from "./lib/errors";
import authRoutes from "./routes/auth";
import usersRoutes from "./routes/users";
import citiesRoutes from "./routes/cities";
import branchesRoutes from "./routes/branches";
import groupsRoutes from "./routes/groups";
import eventsRoutes from "./routes/events";
import attendanceRoutes from "./routes/attendance";
import announcementsRoutes from "./routes/announcements";
import materialsRoutes from "./routes/materials";

const app = new Hono();

// ─── Global Middleware ──────────────────────────────────────────────────────
app.use("*", logger());
app.use(
  "*",
  cors({
    origin: "*",
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
  }),
);

// ─── Health Check ───────────────────────────────────────────────────────────
app.get("/", (c) => {
  return c.json({ status: "ok", message: "edu-ngo-platform API" });
});

// ─── Route'ları Bağla ───────────────────────────────────────────────────────
app.route("/auth", authRoutes);
app.route("/users", usersRoutes);
app.route("/cities", citiesRoutes);
app.route("/branches", branchesRoutes);
app.route("/groups", groupsRoutes);
app.route("/events", eventsRoutes);
app.route("/attendance", attendanceRoutes);
app.route("/announcements", announcementsRoutes);
app.route("/materials", materialsRoutes);

// ─── Hata Yönetimi ──────────────────────────────────────────────────────────
app.onError(errorHandler);

export default app;
