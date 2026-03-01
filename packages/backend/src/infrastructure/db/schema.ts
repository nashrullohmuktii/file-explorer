import { pgTable, text, bigint, timestamp, AnyPgColumn } from "drizzle-orm/pg-core";

export const folders = pgTable("folders", {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    parentId: text("parent_id").references((): AnyPgColumn => folders.id),
    name: text("name").notNull(),
    type: text("type").notNull(), // "folder" or "file"
    mimeType: text("mime_type"),
    sizeBytes: bigint("size_bytes", { mode: "number" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
