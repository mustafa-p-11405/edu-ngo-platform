import { pgTable, serial, uuid, unique } from "drizzle-orm/pg-core";
import { announcements } from "./announcements";
import { groups } from "./groups";

export const announcementGroups = pgTable(
  "announcement_groups",
  {
    id: serial("id").primaryKey(),
    announcementId: uuid("announcement_id")
      .notNull()
      .references(() => announcements.id, { onDelete: "cascade" }),
    groupId: uuid("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
  },
  (t) => ({
    unq: unique().on(t.announcementId, t.groupId),
  }),
);
