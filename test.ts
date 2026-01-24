import { pgTable, serial, varchar, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export const users = pgTable("users",
    // define the columns
    {
        id: serial("id").primaryKey(),
        email: varchar("email", {length: 255 }).notNull(),
        name: varchar("name", { length: 100 }).notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
    },
    //create index after the columns are created
    (t) => ({
        email_uq: uniqueIndex("email_unique_uq").on(t.email),
    })

)