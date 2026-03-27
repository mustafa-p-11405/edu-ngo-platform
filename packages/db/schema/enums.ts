import { pgEnum } from "drizzle-orm/pg-core";
export const userRoleEnum = pgEnum("user_role", [
    "student",
    "group_leader",
    "admin",
]);
export const userStatusEnum = pgEnum("user_status", [
    "pending",
    "active",
    "suspended",
]);
export const attendanceStatusEnum = pgEnum("attendance_status", [
    "present",
    "absent",
]);
export const materialTypeEnum = pgEnum("material_type", [
    "pdf",
    "image",
    "text",
    "quiz",
]);
export const announcementTypeEnum = pgEnum("announcement_type", [
    "general",
    "group",
    "urgent",
]);
export const devicePlatformEnum = pgEnum("device_platform", ["ios", "android"]);
