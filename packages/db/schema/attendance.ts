import { pgTable, serial, uuid, timestamp, unique } from "drizzle-orm/pg-core";
import { attendanceStatusEnum } from "./enums";
import { events } from "./events";
import { users } from "./users";

export const attendance = pgTable(
  "attendance",
  {
    id: serial("id").primaryKey(),
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    status: attendanceStatusEnum("status").notNull(),
    // The group leader who recorded this entry
    markedBy: uuid("marked_by")
      .notNull()
      .references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    // A student can only have one attendance record per event
    eventUserUnique: unique("attendance_event_user_unique").on(
      table.eventId,
      table.userId,
    ),
  }),
);
