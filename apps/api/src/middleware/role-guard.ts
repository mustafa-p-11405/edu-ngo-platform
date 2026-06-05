import { createMiddleware } from "hono/factory";
import type { UserRole } from "shared";
import type { AuthVariables } from "./auth";

// ─── Rol Tabanlı Yetkilendirme ──────────────────────────────────────────────
// Kullanım: requireRole("admin") veya requireRole("group_leader", "admin")
export function requireRole(...allowedRoles: UserRole[]) {
  return createMiddleware<{ Variables: AuthVariables }>(async (c, next) => {
    const user = c.get("user");

    if (!user) {
      return c.json({ success: false, message: "Yetkilendirme gerekli" }, 401);
    }

    if (!allowedRoles.includes(user.role)) {
      return c.json(
        { success: false, message: "Bu işlem için yetkiniz bulunmamaktadır" },
        403,
      );
    }

    await next();
  });
}
