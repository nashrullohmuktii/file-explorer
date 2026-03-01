import { defineConfig } from "drizzle-kit";

export default defineConfig({
    schema: "./src/infrastructure/db/schema.ts",
    out: "./drizzle",
    dialect: "postgresql",
    dbCredentials: {
        url: process.env.DATABASE_URL ?? "postgres://explorer:explorer_pass@localhost:5432/file_explorer",
    },
});
