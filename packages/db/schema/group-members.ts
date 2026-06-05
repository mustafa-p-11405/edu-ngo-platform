import { pgTable, serial, uuid, timestamp } from "drizzle-orm/pg-core";
import { groups } from "./groups";
import { users } from "./users";

export const groupMembers = pgTable("group_members", {
  id: serial("id").primaryKey(),
  groupId: uuid("group_id")
    .notNull()
    .references(() => groups.id),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  joinedAt: timestamp("joined_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  // NULL → active member; set when the student leaves or is transferred
  leftAt: timestamp("left_at", { withTimezone: true }),
});
