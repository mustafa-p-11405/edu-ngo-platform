import {
  pgTable,
  serial,
  varchar,
  integer,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";
import { cities } from "./cities";

export const branches = pgTable(
  "branches",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 150 }).notNull(),
    cityId: integer("city_id")
      .notNull()
      .references(() => cities.id),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    cityNameUnique: unique("branches_city_name_unique").on(
      table.cityId,
      table.name,
    ),
  }),
);
