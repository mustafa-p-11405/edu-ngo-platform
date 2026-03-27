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
export type UserRole = "student" | "group_leader" | "admin";
export type UserStatus = "pending" | "active" | "suspended";
export type AttendanceStatus = "present" | "absent";
export type MaterialType = "pdf" | "image" | "text" | "quiz";
export type AnnouncementType = "general" | "group" | "urgent";
export type DevicePlatform = "ios" | "android";
export interface UserInfo {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string | null;
    role: UserRole;
    status: UserStatus;
    school: string | null;
    gradeLevel: number | null;
    branchId: number | null;
    profileImageUrl: string | null;
    createdAt: string;
    updatedAt: string;
}
export interface SessionInfo {
    id: string;
    token: string;
    expiresAt: string;
    ipAddress: string | null;
    userAgent: string | null;
    createdAt: string;
}
export interface LoginResponse {
    user: UserInfo;
    session: SessionInfo;
}
