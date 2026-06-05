import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import type { ApiResponse } from "shared";

// ─── Uygulama Hatası ────────────────────────────────────────────────────────
export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

// ─── Hono Error Handler (onError) ───────────────────────────────────────────
export function errorHandler(err: Error, c: Context): Response {
  console.error(`[ERROR] ${err.name}: ${err.message}`);

  // Zod doğrulama hatası (zod-validator middleware'den gelebilir)
  if (err.name === "ZodError" && "issues" in err) {
    const zodErr = err as unknown as { issues: Array<{ path: (string | number)[]; message: string }> };
    const response: ApiResponse = {
      success: false,
      message: "Validasyon hatası",
      errors: zodErr.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    };
    return c.json(response, 400);
  }

  // Uygulama Hatası
  if (err instanceof AppError) {
    const response: ApiResponse = {
      success: false,
      message: err.message,
    };
    return c.json(response, err.statusCode as 400);
  }

  // Hono HTTP Exception
  if (err instanceof HTTPException) {
    const response: ApiResponse = {
      success: false,
      message: err.message,
    };
    return c.json(response, err.status);
  }

  // Bilinmeyen Hata
  const response: ApiResponse = {
    success: false,
    message: "Sunucu hatası oluştu",
  };
  return c.json(response, 500);
}
