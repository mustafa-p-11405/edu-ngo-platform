import { pgTable, uuid, varchar, integer, text, timestamp, } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { branches } from "./branches";
import { users } from "./users";
export const groups = pgTable("groups", {
    id: uuid("id")
        .primaryKey()
        .default(sql `gen_random_uuid()`),
    name: varchar("name", { length: 150 }).notNull(),
    description: text("description"),
    branchId: integer("branch_id")
        .notNull()
        .references(() => branches.id),
    leaderId: uuid("leader_id").references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true })
        .notNull()
        .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
        .notNull()
        .defaultNow(),
});
