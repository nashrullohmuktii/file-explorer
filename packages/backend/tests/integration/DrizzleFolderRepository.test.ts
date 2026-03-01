/**
 * Integration tests: DrizzleFolderRepository
 *
 * Runs against a real PostgreSQL database.
 * Requires DATABASE_URL pointing to the dev/test database.
 * Each test cleans up the folders table before and after.
 */
import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { join } from "path";
import * as schema from "../../src/infrastructure/db/schema";
import { folders } from "../../src/infrastructure/db/schema";
import { DrizzleFolderRepository } from "../../src/infrastructure/repositories/DrizzleFolderRepository";

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

const TEST_DATABASE_URL =
    process.env.DATABASE_URL ??
    "postgres://explorer:explorer_pass@localhost:5433/file_explorer";

let pool: Pool;
let db: ReturnType<typeof drizzle<typeof schema>>;
let repo: DrizzleFolderRepository;

function makeNode(overrides: Partial<typeof folders.$inferInsert> = {}) {
    return {
        id: crypto.randomUUID(),
        name: "Test Folder",
        type: "folder" as const,
        parentId: null,
        mimeType: null,
        sizeBytes: null,
        ...overrides,
    };
}

beforeEach(async () => {
    pool = new Pool({ connectionString: TEST_DATABASE_URL });
    db = drizzle(pool, { schema });
    await migrate(db, { migrationsFolder: join(process.cwd(), "drizzle") });
    await db.delete(folders);
    repo = new DrizzleFolderRepository(db);
});

afterEach(async () => {
    await db.delete(folders);
    await pool.end();
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("DrizzleFolderRepository (integration)", () => {
    describe("findAll", () => {
        it("returns empty array when no nodes exist", async () => {
            const result = await repo.findAll();
            expect(result).toHaveLength(0);
        });

        it("returns all inserted nodes", async () => {
            await db.insert(folders).values([
                makeNode({ name: "Documents" }),
                makeNode({ name: "Pictures" }),
            ]);

            const result = await repo.findAll();
            expect(result).toHaveLength(2);
            expect(result.map((n) => n.name).sort()).toEqual(["Documents", "Pictures"]);
        });
    });

    describe("findChildren", () => {
        it("returns only root nodes when parentId is null", async () => {
            const root = makeNode({ id: "root-1", name: "Root" });
            const child = makeNode({ id: "child-1", name: "Child", parentId: "root-1" });
            await db.insert(folders).values([root, child]);

            const result = await repo.findChildren(null);
            expect(result).toHaveLength(1);
            expect(result[0].name).toBe("Root");
        });

        it("returns only direct children (not grandchildren)", async () => {
            const parent = makeNode({ id: "p-1", name: "Parent" });
            const child1 = makeNode({ id: "c-1", name: "Child 1", parentId: "p-1" });
            const child2 = makeNode({ id: "c-2", name: "Child 2", parentId: "p-1" });
            const grandchild = makeNode({ id: "g-1", name: "Grandchild", parentId: "c-1" });
            await db.insert(folders).values([parent, child1, child2, grandchild]);

            const result = await repo.findChildren("p-1");
            expect(result).toHaveLength(2);
            expect(result.map((n) => n.name).sort()).toEqual(["Child 1", "Child 2"]);
        });

        it("returns empty array for a childless folder", async () => {
            const folder = makeNode({ id: "lone-1", name: "Lone Wolf" });
            await db.insert(folders).values([folder]);

            const result = await repo.findChildren("lone-1");
            expect(result).toHaveLength(0);
        });
    });

    describe("search", () => {
        it("returns nodes whose name contains the query (case-insensitive)", async () => {
            await db.insert(folders).values([
                makeNode({ name: "Documents" }),
                makeNode({ name: "DOC_archive" }),
                makeNode({ name: "Pictures" }),
            ]);

            const result = await repo.search("doc");
            expect(result).toHaveLength(2);
            expect(result.map((n) => n.name).sort()).toEqual(["DOC_archive", "Documents"]);
        });

        it("returns empty array when nothing matches", async () => {
            await db.insert(folders).values([makeNode({ name: "Documents" })]);
            const result = await repo.search("xyz_nomatch");
            expect(result).toHaveLength(0);
        });
    });

    describe("findById", () => {
        it("returns the correct folder by id", async () => {
            const folder = makeNode({
                id: "find-me",
                name: "Report",
                type: "file",
                mimeType: "application/pdf",
                sizeBytes: 1024,
            });
            await db.insert(folders).values([folder]);

            const result = await repo.findById("find-me");
            expect(result).not.toBeNull();
            expect(result!.name).toBe("Report");
            expect(result!.mimeType).toBe("application/pdf");
            expect(result!.sizeBytes).toBe(1024);
        });

        it("returns null for a non-existent id", async () => {
            const result = await repo.findById(crypto.randomUUID());
            expect(result).toBeNull();
        });
    });

    describe("updateFolder", () => {
        it("updates the node name and returns the updated node", async () => {
            const folder = makeNode({ id: "update-1", name: "Old Name" });
            await db.insert(folders).values([folder]);

            const updated = await repo.updateFolder("update-1", "New Name");
            expect(updated.name).toBe("New Name");

            // Verify persistence
            const found = await repo.findById("update-1");
            expect(found?.name).toBe("New Name");
        });

        it("throws an error if the node does not exist", async () => {
            await expect(repo.updateFolder(crypto.randomUUID(), "New Name")).rejects.toThrow(/not found/i);
        });
    });

    describe("deleteFolder", () => {
        it("deletes a single node with no children", async () => {
            const folder = makeNode({ id: "del-1" });
            await db.insert(folders).values([folder]);

            await repo.deleteFolder("del-1");

            const found = await repo.findById("del-1");
            expect(found).toBeNull();
        });

        it("recursively deletes a node and all of its descendants", async () => {
            // Tree: Root -> Child -> Grandchild -> GreatGrandchild
            const root = makeNode({ id: "root-del", name: "Root" });
            const child1 = makeNode({ id: "child-del-1", parentId: "root-del" });
            const child2 = makeNode({ id: "child-del-2", parentId: "root-del" });
            const grand1 = makeNode({ id: "grand-del-1", parentId: "child-del-1" });
            const great1 = makeNode({ id: "great-del-1", parentId: "grand-del-1" });

            await db.insert(folders).values([root, child1, child2, grand1, great1]);

            // Ensure they exist
            expect(await repo.findAll()).toHaveLength(5);

            // Delete root should cascade down to all of them
            await repo.deleteFolder("root-del");

            // Verify they are all gone
            const remaining = await repo.findAll();
            expect(remaining).toHaveLength(0);
        });
    });
});
