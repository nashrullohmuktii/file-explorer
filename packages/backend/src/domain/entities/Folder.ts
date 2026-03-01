// Domain Entity: Folder
// Represents both folders and files in the file system tree.

export const FolderType = {
  FOLDER: "folder",
  FILE: "file",
} as const;

export type FolderType = (typeof FolderType)[keyof typeof FolderType];

export interface Folder {
  id: string;
  parentId: string | null;
  name: string;
  type: FolderType;
  mimeType: string | null;
  sizeBytes: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateFolderInput {
  name: string;
  type: FolderType;
  parentId: string | null;
  mimeType?: string | null;
  sizeBytes?: number | null;
}

/**
 * TreeFolder is a Folder enriched with its children for the full-tree response.
 * Children are built in the application layer, not fetched recursively from DB.
 */
export interface TreeFolder extends Folder {
  children: TreeFolder[];
}
