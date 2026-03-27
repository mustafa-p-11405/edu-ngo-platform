import { pgTable, serial, uuid, varchar, timestamp } from "drizzle-orm/pg-core";
import { devicePlatformEnum } from "./enums";
import { users } from "./users";
export const pushTokens = pgTable("push_tokens", {
    id: serial("id").primaryKey(),
    userId: uuid("user_id")
        .notNull()
        .references(() => users.id, { onDelete: "cascade" }),
    token: varchar("token", { length: 255 }).notNull().unique(),
    platform: devicePlatformEnum("platform").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
        .notNull()
        .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
        .notNull()
        .defaultNow(),
});
