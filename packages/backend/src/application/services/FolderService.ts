import { Folder, TreeFolder } from "../../domain/entities/Folder";
import { IFolderRepository } from "../../domain/ports/IFolderRepository";

export class FolderService {
    constructor(private folderRepository: IFolderRepository) { }

    /**
     * Returns the full tree structure for the left panel.
     */
    async getFullTree(): Promise<TreeFolder[]> {
        const flatItems = await this.folderRepository.findAll();
        return this.buildTree(flatItems);
    }

    /**
     * Returns children for the right panel.
     */
    async getChildren(parentId: string | null): Promise<Folder[]> {
        return this.folderRepository.findChildren(parentId);
    }

    /**
     * Search folders/files by name.
     */
    async search(query: string): Promise<Folder[]> {
        return this.folderRepository.search(query);
    }

    /**
     * Creates a new folder under the given parent (or at root if parentId is null).
     * Throws if the name is empty.
     */
    async createFolder(name: string, parentId: string | null): Promise<Folder> {
        const trimmed = name.trim();
        if (!trimmed) {
            throw new Error("Folder name must not be empty");
        }
        return this.folderRepository.createFolder({ name: trimmed, type: "folder", parentId });
    }

    /**
     * Renames an existing folder or file.
     * Throws if the new name is empty.
     */
    async renameFolder(id: string, newName: string): Promise<Folder> {
        const trimmed = newName.trim();
        if (!trimmed) {
            throw new Error("Name must not be empty");
        }
        return this.folderRepository.updateFolder(id, trimmed);
    }

    /**
     * Deletes a folder or file by its ID.
     */
    async deleteFolder(id: string): Promise<void> {
        await this.folderRepository.deleteFolder(id);
    }

    /**
     * Builds a recursive tree structure from a flat list in O(n) time.
     */
    private buildTree(items: Folder[]): TreeFolder[] {
        const map = new Map<string | null, TreeFolder[]>();
        const allItemsMap = new Map<string, TreeFolder>();

        // Initial pass: transform all to TreeFolder and group by parentId
        for (const item of items) {
            const treeFolder: TreeFolder = { ...item, children: [] };
            allItemsMap.set(item.id, treeFolder);

            if (!map.has(item.parentId)) {
                map.set(item.parentId, []);
            }
            map.get(item.parentId)!.push(treeFolder);
        }

        // Connect children to parents
        for (const item of items) {
            const parentId = item.parentId;
            if (parentId !== null) {
                const parent = allItemsMap.get(parentId);
                if (parent) {
                    parent.children = map.get(parentId) || [];
                }
            }
        }

        // Return root items (those with parentId === null)
        return map.get(null) || [];
    }
}
