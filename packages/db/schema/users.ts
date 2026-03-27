import { pgTable, uuid, varchar, integer, text, timestamp, } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { userRoleEnum, userStatusEnum } from "./enums";
import { branches } from "./branches";
export const users = pgTable("users", {
    id: uuid("id")
        .primaryKey()
        .default(sql `gen_random_uuid()`),
    email: varchar("email", { length: 255 }).notNull().unique(),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    firstName: varchar("first_name", { length: 100 }).notNull(),
    lastName: varchar("last_name", { length: 100 }).notNull(),
    phone: varchar("phone", { length: 20 }),
    role: userRoleEnum("role").notNull().default("student"),
    status: userStatusEnum("status").notNull().default("pending"),
    school: varchar("school", { length: 200 }),
    gradeLevel: integer("grade_level"),
    branchId: integer("branch_id").references(() => branches.id),
    profileImageUrl: text("profile_image_url"),
    createdAt: timestamp("created_at", { withTimezone: true })
        .notNull()
        .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
        .notNull()
        .defaultNow(),
});
