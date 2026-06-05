import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  timestamp,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { materialTypeEnum } from "./enums";
import { events } from "./events";
import { users } from "./users";

export const materials = pgTable("materials", {
  id: uuid("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id),
  title: varchar("title", { length: 200 }).notNull(),
  type: materialTypeEnum("type").notNull(),
  // Used when type is 'pdf' or 'image'
  fileUrl: text("file_url"),
  // Used when type is 'text' or 'quiz'
  content: text("content"),
  sortOrder: integer("sort_order").notNull().default(0),
  uploadedBy: uuid("uploaded_by")
    .notNull()
    .references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
