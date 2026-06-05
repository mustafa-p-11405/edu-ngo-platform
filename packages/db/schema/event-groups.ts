import { pgTable, serial, uuid, unique } from "drizzle-orm/pg-core";
import { events } from "./events";
import { groups } from "./groups";

export const eventGroups = pgTable(
  "event_groups",
  {
    id: serial("id").primaryKey(),
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    groupId: uuid("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
  },
  (t) => ({
    unq: unique().on(t.eventId, t.groupId),
  }),
);
