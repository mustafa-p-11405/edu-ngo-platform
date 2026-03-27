import "dotenv/config";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { errorHandler } from "./lib/errors";
import authRoutes from "./routes/auth";
import usersRoutes from "./routes/users";
import locationsRoutes from "./routes/locations";
import groupsRoutes from "./routes/groups";
import eventsRoutes from "./routes/events";
import attendanceRoutes from "./routes/attendance";
import announcementsRoutes from "./routes/announcements";
import materialsRoutes from "./routes/materials";
import pushTokensRoutes from "./routes/push-tokens";
const app = new Hono();
app.use("*", logger());
app.use("*", cors({
    origin: "*",
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
}));
app.get("/", (c) => {
    return c.json({ status: "ok", message: "edu-ngo-platform API" });
});
app.route("/auth", authRoutes);
app.route("/users", usersRoutes);
app.route("/locations", locationsRoutes);
app.route("/groups", groupsRoutes);
app.route("/events", eventsRoutes);
app.route("/attendance", attendanceRoutes);
app.route("/announcements", announcementsRoutes);
app.route("/materials", materialsRoutes);
app.route("/push-tokens", pushTokensRoutes);
app.onError(errorHandler);
export default app;
