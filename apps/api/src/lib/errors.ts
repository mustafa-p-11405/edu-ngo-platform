import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import type { ApiResponse } from "shared";
export class AppError extends Error {
    constructor(public statusCode: number, message: string, public code?: string) {
        super(message);
        this.name = "AppError";
    }
}
export function errorHandler(err: Error, c: Context): Response {
    console.error(`[ERROR] ${err.name}: ${err.message}`);
    if (err.name === "ZodError" && "issues" in err) {
        const zodErr = err as unknown as {
            issues: Array<{
                path: (string | number)[];
                message: string;
            }>;
        };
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
    if (err instanceof AppError) {
        const response: ApiResponse = {
            success: false,
            message: err.message,
        };
        return c.json(response, err.statusCode as 400);
    }
    if (err instanceof HTTPException) {
        const response: ApiResponse = {
            success: false,
            message: err.message,
        };
        return c.json(response, err.status);
    }
    const response: ApiResponse = {
        success: false,
        message: "Sunucu hatası oluştu",
    };
    return c.json(response, 500);
}
