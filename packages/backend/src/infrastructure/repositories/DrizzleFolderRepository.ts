import { drizzle } from "drizzle-orm/node-postgres";
import { folders } from "../db/schema";
import * as schema from "../db/schema";
import { IFolderRepository } from "../../domain/ports/IFolderRepository";
import { Folder, FolderType, CreateFolderInput } from "../../domain/entities/Folder";
import { eq, isNull, ilike, inArray } from "drizzle-orm";
import { db as defaultDb } from "../db/db";

type Db = ReturnType<typeof drizzle<typeof schema>>;

export class DrizzleFolderRepository implements IFolderRepository {
    private readonly db: Db;

    constructor(db?: Db) {
        this.db = db ?? defaultDb;
    }

    async findAll(): Promise<Folder[]> {
        const results = await this.db.select().from(folders);
        return results.map(this.mapToEntity);
    }

    async findChildren(parentId: string | null): Promise<Folder[]> {
        const query = parentId
            ? this.db.select().from(folders).where(eq(folders.parentId, parentId))
            : this.db.select().from(folders).where(isNull(folders.parentId));

        const results = await query;
        return results.map(this.mapToEntity);
    }

    async search(query: string): Promise<Folder[]> {
        const results = await this.db.select().from(folders).where(ilike(folders.name, `%${query}%`));
        return results.map(this.mapToEntity);
    }

    async findById(id: string): Promise<Folder | null> {
        const results = await this.db.select().from(folders).where(eq(folders.id, id)).limit(1);
        if (results.length === 0) return null;
        return this.mapToEntity(results[0]);
    }

    async createFolder(input: CreateFolderInput): Promise<Folder> {
        const [created] = await this.db
            .insert(folders)
            .values({
                name: input.name,
                type: input.type,
                parentId: input.parentId,
                mimeType: input.mimeType ?? null,
                sizeBytes: input.sizeBytes ?? null,
            })
            .returning();
        return this.mapToEntity(created);
    }

    async updateFolder(id: string, name: string): Promise<Folder> {
        const [updated] = await this.db
            .update(folders)
            .set({ name, updatedAt: new Date() })
            .where(eq(folders.id, id))
            .returning();

        if (!updated) {
            throw new Error(`Folder with id ${id} not found`);
        }
        return this.mapToEntity(updated);
    }

    async deleteFolder(id: string): Promise<void> {
        // Recursive deletion without CASCADE: Find all descendant IDs
        const allFolders = await this.findAll();
        const idsToDelete = new Set<string>();

        const collectRecursive = (folderId: string) => {
            idsToDelete.add(folderId);
            const children = allFolders.filter(n => n.parentId === folderId);
            for (const child of children) {
                collectRecursive(child.id);
            }
        };

        collectRecursive(id);

        if (idsToDelete.size > 0) {
            await this.db.delete(folders).where(inArray(folders.id, Array.from(idsToDelete)));
        }
    }

    private mapToEntity(row: typeof folders.$inferSelect): Folder {
        return {
            id: row.id,
            parentId: row.parentId,
            name: row.name,
            type: row.type as FolderType,
            mimeType: row.mimeType,
            sizeBytes: row.sizeBytes,
            createdAt: row.createdAt,
            updatedAt: row.updatedAt,
        };
    }
}
