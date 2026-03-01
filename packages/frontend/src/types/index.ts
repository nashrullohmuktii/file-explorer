export type FolderType = 'folder' | 'file';

export interface Folder {
    id: string;
    parentId: string | null;
    name: string;
    type: FolderType;
    mimeType: string | null;
    sizeBytes: number | null;
    createdAt: string;
    updatedAt: string;
}

export interface TreeFolder extends Folder {
    children: TreeFolder[];
}
