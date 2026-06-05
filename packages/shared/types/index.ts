// ─── Genel API Yanıt Tipi ────────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: ApiFieldError[];
}

export interface ApiFieldError {
  field: string;
  message: string;
}

// ─── Enum Tipleri (DB şemasıyla senkron) ────────────────────────────────────
export type UserRole = "student" | "group_leader" | "admin";
export type UserStatus = "pending" | "active" | "suspended";
export type AttendanceStatus = "present" | "absent";
export type MaterialType = "pdf" | "image" | "text" | "quiz";
export type AnnouncementType = "general" | "group" | "urgent";

// ─── Kullanıcı Bilgileri (client-safe, password hariç) ───────────────────────
export interface UserInfo {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string | null;
  role: UserRole;
  status: UserStatus;
  school: string | null;
  gradeLevel: number | null;
  branchId: number | null;
  image: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Session Bilgileri ───────────────────────────────────────────────────────
export interface SessionInfo {
  id: string;
  token: string;
  expiresAt: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

// ─── Auth Yanıt Tipleri ──────────────────────────────────────────────────────
export interface LoginResponse {
  user: UserInfo;
  session: SessionInfo;
}
