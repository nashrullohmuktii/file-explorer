/**
 * Integration tests: HTTP API endpoints via Elysia
 *
 * Spins up the full Elysia app in-process using handle()
 * and tests all folder endpoints against a real PostgreSQL database.
 */
import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { join } from "path";
import * as schema from "../../src/infrastructure/db/schema";
import { folders } from "../../src/infrastructure/db/schema";
import { DrizzleFolderRepository } from "../../src/infrastructure/repositories/DrizzleFolderRepository";
import { FolderService } from "../../src/application/services/FolderService";
import { t } from "elysia";

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

const TEST_DATABASE_URL =
    process.env.DATABASE_URL ??
    "postgres://explorer:explorer_pass@localhost:5433/file_explorer";

let pool: Pool;
let db: ReturnType<typeof drizzle<typeof schema>>;
let app: ReturnType<typeof buildApp>;

function buildApp(db: ReturnType<typeof drizzle<typeof schema>>) {
    const repo = new DrizzleFolderRepository(db);
    const service = new FolderService(repo);

    const routes = new Elysia({ prefix: "/folders" })
        .get("/tree", () => service.getFullTree())
        .get("/:id/children", ({ params }) => service.getChildren(params.id), {
            params: t.Object({ id: t.String() }),
        })
        .get("/root/children", () => service.getChildren(null))
        .get("/search", ({ query }) => service.search(query.q as string), {
            query: t.Object({ q: t.String() }),
        })
        .post("/", async ({ body, set }) => {
            const folder = await service.createFolder(body.name, body.parentId);
            set.status = 201;
            return folder;
        }, {
            body: t.Object({
                name: t.String({ minLength: 1 }),
                parentId: t.Union([t.String(), t.Null()]),
            })
        })
        .patch("/:id", async ({ params, body }) => {
            return await service.renameFolder(params.id, body.name);
        }, {
            params: t.Object({ id: t.String() }),
            body: t.Object({ name: t.String({ minLength: 1 }) })
        })
        .delete("/:id", async ({ params, set }) => {
            await service.deleteFolder(params.id);
            set.status = 204;
        }, {
            params: t.Object({ id: t.String() })
        });

    return new Elysia()
        .use(cors())
        .use(new Elysia({ prefix: "/api/v1" }).use(routes));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function request(path: string): Promise<{ status: number; body: any }> {
    const res = await app.handle(new Request(`http://localhost${path}`));
    const body = await res.json();
    return { status: res.status, body };
}

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

async function seedFixtures() {
    const root = { id: "root-1", name: "Documents", type: "folder" as const, parentId: null, mimeType: null, sizeBytes: null };
    const child = { id: "child-1", name: "Work", type: "folder" as const, parentId: "root-1", mimeType: null, sizeBytes: null };
    const file = { id: "file-1", name: "report.pdf", type: "file" as const, parentId: "child-1", mimeType: "application/pdf", sizeBytes: 102400 };
    await db.insert(folders).values([root, child, file]);
    return { root, child, file };
}

// ---------------------------------------------------------------------------
// Suite
// ---------------------------------------------------------------------------

beforeEach(async () => {
    pool = new Pool({ connectionString: TEST_DATABASE_URL });
    db = drizzle(pool, { schema });
    await migrate(db, { migrationsFolder: join(process.cwd(), "drizzle") });
    await db.delete(folders);
    app = buildApp(db);
});

afterEach(async () => {
    await db.delete(folders);
    await pool.end();
});

describe("Folder HTTP API (integration)", () => {
    describe("GET /api/v1/folders/tree", () => {
        it("returns 200 and empty array with no data", async () => {
            const { status, body } = await request("/api/v1/folders/tree");
            expect(status).toBe(200);
            expect(body).toEqual([]);
        });

        it("returns nested tree structure", async () => {
            await seedFixtures();

            const { status, body } = await request("/api/v1/folders/tree");
            expect(status).toBe(200);
            expect(body).toHaveLength(1);
            expect(body[0].name).toBe("Documents");
            expect(body[0].children[0].name).toBe("Work");
            expect(body[0].children[0].children[0].name).toBe("report.pdf");
        });
    });

    describe("GET /api/v1/folders/root/children", () => {
        it("returns root-level folders only", async () => {
            await seedFixtures();

            const { status, body } = await request("/api/v1/folders/root/children");
            expect(status).toBe(200);
            expect(body).toHaveLength(1);
            expect(body[0].name).toBe("Documents");
        });
    });

    describe("GET /api/v1/folders/:id/children", () => {
        it("returns direct children of a given folder", async () => {
            await seedFixtures();

            const { status, body } = await request("/api/v1/folders/root-1/children");
            expect(status).toBe(200);
            expect(body).toHaveLength(1);
            expect(body[0].name).toBe("Work");
        });

        it("returns empty array for a leaf folder", async () => {
            await seedFixtures();

            const { status, body } = await request("/api/v1/folders/file-1/children");
            expect(status).toBe(200);
            expect(body).toEqual([]);
        });
    });

    describe("GET /api/v1/folders/search?q=", () => {
        it("returns folders matching the query", async () => {
            await seedFixtures();

            const { status, body } = await request("/api/v1/folders/search?q=report");
            expect(status).toBe(200);
            expect(body).toHaveLength(1);
            expect(body[0].name).toBe("report.pdf");
        });

        it("is case-insensitive", async () => {
            await seedFixtures();

            const { status, body } = await request("/api/v1/folders/search?q=REPORT");
            expect(status).toBe(200);
            expect(body).toHaveLength(1);
        });

        it("returns empty array when nothing matches", async () => {
            await seedFixtures();

            const { status, body } = await request("/api/v1/folders/search?q=xyz_nothing");
            expect(status).toBe(200);
            expect(body).toEqual([]);
        });
    });

    describe("POST /api/v1/folders", () => {
        it("returns 201 and the created folder at root level", async () => {
            const res = await app.handle(new Request("http://localhost/api/v1/folders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: "Brand New Folder", parentId: null }),
            }));
            const body = await res.json() as any;

            expect(res.status).toBe(201);
            expect(body.name).toBe("Brand New Folder");
            expect(body.type).toBe("folder");
            expect(body.parentId).toBeNull();
            expect(body.id).toBeDefined();
        });

        it("creates a folder under a specific parent", async () => {
            const { root } = await seedFixtures();

            const res = await app.handle(new Request("http://localhost/api/v1/folders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: "Sub Folder", parentId: root.id }),
            }));
            const body = await res.json() as any;

            expect(res.status).toBe(201);
            expect(body.name).toBe("Sub Folder");
            expect(body.parentId).toBe(root.id);

            // Verify it's actually persisted
            const { body: children } = await request(`/api/v1/folders/${root.id}/children`);
            expect(children.some((n: { name: string }) => n.name === "Sub Folder")).toBe(true);
        });

        it("returns 422 when name is missing", async () => {
            const res = await app.handle(new Request("http://localhost/api/v1/folders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ parentId: null }),
            }));
            expect(res.status).toBe(422);
        });
    });

    describe("PATCH /api/v1/folders/:id", () => {
        it("returns 200 and the updated folder", async () => {
            const { child } = await seedFixtures();

            const res = await app.handle(new Request(`http://localhost/api/v1/folders/${child.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: "Renamed Folder" }),
            }));
            const body = await res.json() as any;

            expect(res.status).toBe(200);
            expect(body.name).toBe("Renamed Folder");
            expect(body.id).toBe(child.id);
        });

        it("returns 422 when name is empty", async () => {
            const { child } = await seedFixtures();

            const res = await app.handle(new Request(`http://localhost/api/v1/folders/${child.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: "" }),
            }));

            expect(res.status).toBe(422);
        });
    });

    describe("DELETE /api/v1/folders/:id", () => {
        it("deletes a single file and returns 204", async () => {
            const { file } = await seedFixtures();

            const res = await app.handle(new Request(`http://localhost/api/v1/folders/${file.id}`, {
                method: "DELETE",
            }));

            expect(res.status).toBe(204);

            const { body } = await request(`/api/v1/folders/search?q=report.pdf`);
            expect(body).toHaveLength(0);
        });

        it("recursively deletes a folder and all its contents", async () => {
            const { root } = await seedFixtures();

            // Root has Child, Child has File. Deleting Root should delete all 3.
            const res = await app.handle(new Request(`http://localhost/api/v1/folders/${root.id}`, {
                method: "DELETE",
            }));

            expect(res.status).toBe(204);

            // Verify tree is empty
            const { body } = await request("/api/v1/folders/tree");
            expect(body).toHaveLength(0);
        });
    });
});
