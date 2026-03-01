import { Folder, CreateFolderInput } from "../entities/Folder";

export interface IFolderRepository {
    /**
     * Fetches the entire flat list of folders/files for building the tree.
     */
    findAll(): Promise<Folder[]>;

    /**
     * Fetches direct sub-folders and files for a given parent.
     */
    findChildren(parentId: string | null): Promise<Folder[]>;

    /**
     * Searches for folders/files by name.
     */
    search(query: string): Promise<Folder[]>;

    /**
     * Finds a single folder/file by ID.
     */
    findById(id: string): Promise<Folder | null>;

    /**
     * Creates a new folder or file and returns it.
     */
    createFolder(input: CreateFolderInput): Promise<Folder>;

    /**
     * Updates an existing folder or file.
     */
    updateFolder(id: string, name: string): Promise<Folder>;

    /**
     * Deletes a folder or file by its ID.
     */
    deleteFolder(id: string): Promise<void>;
}
