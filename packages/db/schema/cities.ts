import { pgTable, serial, varchar, timestamp } from "drizzle-orm/pg-core";
export const cities = pgTable("cities", {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 100 }).notNull().unique(),
    createdAt: timestamp("created_at", { withTimezone: true })
        .notNull()
        .defaultNow(),
});
