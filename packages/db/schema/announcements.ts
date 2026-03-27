import { pgTable, uuid, varchar, text, timestamp } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { announcementTypeEnum } from "./enums";
import { groups } from "./groups";
import { users } from "./users";
export const announcements = pgTable("announcements", {
    id: uuid("id")
        .primaryKey()
        .default(sql `gen_random_uuid()`),
    title: varchar("title", { length: 200 }).notNull(),
    body: text("body").notNull(),
    type: announcementTypeEnum("type").notNull(),
    groupId: uuid("group_id").references(() => groups.id),
    createdBy: uuid("created_by")
        .notNull()
        .references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true })
        .notNull()
        .defaultNow(),
});
