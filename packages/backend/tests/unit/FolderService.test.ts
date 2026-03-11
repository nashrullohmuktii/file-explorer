import { describe, it, expect } from "bun:test";
import { FolderService } from "../../src/application/services/FolderService";
import { IFolderRepository } from "../../src/domain/ports/IFolderRepository";
import { Folder, CreateFolderInput } from "../../src/domain/entities/Folder";

const mockFolders: Folder[] = [
    { id: "1", parentId: null, name: "Root", type: "folder", mimeType: null, sizeBytes: null, createdAt: new Date(), updatedAt: new Date() },
    { id: "2", parentId: "1", name: "Child", type: "folder", mimeType: null, sizeBytes: null, createdAt: new Date(), updatedAt: new Date() },
    { id: "3", parentId: "2", name: "File.txt", type: "file", mimeType: "text/plain", sizeBytes: 100, createdAt: new Date(), updatedAt: new Date() },
];

function makeMockRepo(overrides: Partial<IFolderRepository> = {}): IFolderRepository {
    return {
        findAll: async () => [],
        findChildren: async () => [],
        search: async () => [],
        findById: async () => null,
        createFolder: async (input: CreateFolderInput) => ({
            id: crypto.randomUUID(),
            parentId: input.parentId,
            name: input.name,
            type: input.type,
            mimeType: input.mimeType ?? null,
            sizeBytes: input.sizeBytes ?? null,
            createdAt: new Date(),
            updatedAt: new Date(),
        }),
        updateFolder: async (id: string, name: string) => ({} as Folder),
        deleteFolder: async (id: string) => { },
        ...overrides,
    };
}

describe("FolderService", () => {
    describe("getFullTree", () => {
        it("builds a recursive tree from flat folders", async () => {
            const repo = makeMockRepo({ findAll: async () => mockFolders });
            const service = new FolderService(repo);
            const tree = await service.getFullTree();

            expect(tree).toHaveLength(1);
            expect(tree[0].name).toBe("Root");
            expect(tree[0].children[0].name).toBe("Child");
            expect(tree[0].children[0].children[0].name).toBe("File.txt");
        });

        it("returns empty array when no folders exist", async () => {
            const service = new FolderService(makeMockRepo());
            expect(await service.getFullTree()).toHaveLength(0);
        });
    });

    describe("createFolder", () => {
        it("creates a folder with the given name and parentId", async () => {
            let captured: CreateFolderInput | null = null;
            const repo = makeMockRepo({
                createFolder: async (input) => {
                    captured = input;
                    return { id: "new-id", parentId: input.parentId, name: input.name, type: input.type, mimeType: null, sizeBytes: null, createdAt: new Date(), updatedAt: new Date() };
                },
            });
            const service = new FolderService(repo);

            const result = await service.createFolder("New Folder", "parent-1");

            expect(captured!.name).toBe("New Folder");
            expect(captured!.type).toBe("folder");
            expect(captured!.parentId).toBe("parent-1");
            expect(result.name).toBe("New Folder");
        });

        it("trims whitespace from the name before creating", async () => {
            let captured: CreateFolderInput | null = null;
            const repo = makeMockRepo({
                createFolder: async (input) => {
                    captured = input;
                    return { id: "x", parentId: null, name: input.name, type: "folder", mimeType: null, sizeBytes: null, createdAt: new Date(), updatedAt: new Date() };
                },
            });
            const service = new FolderService(repo);
            await service.createFolder("  My Folder  ", null);
            expect(captured!.name).toBe("My Folder");
        });

        it("throws when the folder name is empty", async () => {
            const service = new FolderService(makeMockRepo());
            await expect(service.createFolder("", null)).rejects.toThrow("Folder name must not be empty");
        });

        it("throws when the name is only whitespace", async () => {
            const service = new FolderService(makeMockRepo());
            await expect(service.createFolder("   ", null)).rejects.toThrow("Folder name must not be empty");
        });
    });
});
