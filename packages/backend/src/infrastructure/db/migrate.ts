import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import * as schema from "./schema";
import { join } from "path";

async function runMigrations() {
    console.log("🔄 Running migrations...");

    const pool = new Pool({
        connectionString: process.env.DATABASE_URL,
    });

    const db = drizzle(pool, { schema });

    await migrate(db, {
        migrationsFolder: join(process.cwd(), "drizzle"),
    });

    console.log("✅ Migrations completed!");
    await pool.end();
    process.exit(0);
}

runMigrations().catch((err) => {
    console.error("❌ Migration failed:", err);
    process.exit(1);
});
