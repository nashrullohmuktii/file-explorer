import { describe, it, expect, vi, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useExplorerStore } from '@/stores/explorerStore';
import { folderApi } from '@/api/folderApi';
import type { TreeFolder, Folder } from '@/types';

// Mock the entire folderApi module
vi.mock('@/api/folderApi', () => ({
    folderApi: {
        getTree: vi.fn(),
        getChildren: vi.fn(),
        search: vi.fn(),
        createFolder: vi.fn(),
    },
}));

const mockTree: TreeFolder[] = [
    {
        id: '1',
        parentId: null,
        name: 'Documents',
        type: 'folder',
        mimeType: null,
        sizeBytes: null,
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
        children: [],
    },
];

const mockChildren: Folder[] = [
    {
        id: '2',
        parentId: '1',
        name: 'Work',
        type: 'folder',
        mimeType: null,
        sizeBytes: null,
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
    },
    {
        id: '3',
        parentId: '1',
        name: 'report.pdf',
        type: 'file',
        mimeType: 'application/pdf',
        sizeBytes: 102400,
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
    },
];

describe('useExplorerStore', () => {
    beforeEach(() => {
        setActivePinia(createPinia());
        vi.clearAllMocks();
    });

    it('initialises with empty state', () => {
        const store = useExplorerStore();
        expect(store.tree).toEqual([]);
        expect(store.selectedFolderId).toBeNull();
        expect(store.currentChildren).toEqual([]);
        expect(store.isLoading).toBe(false);
        expect(store.error).toBeNull();
    });

    describe('fetchTree', () => {
        it('populates tree on success', async () => {
            vi.mocked(folderApi.getTree).mockResolvedValue(mockTree);
            const store = useExplorerStore();

            await store.fetchTree();

            expect(folderApi.getTree).toHaveBeenCalledOnce();
            expect(store.tree).toEqual(mockTree);
            expect(store.isLoading).toBe(false);
        });

        it('sets error on failure', async () => {
            vi.mocked(folderApi.getTree).mockRejectedValue(new Error('Network error'));
            const store = useExplorerStore();

            await store.fetchTree();

            expect(store.error).toBe('Failed to load folder structure');
            expect(store.isLoading).toBe(false);
        });
    });

    describe('selectFolder', () => {
        it('sets selectedFolderId and fetches children', async () => {
            vi.mocked(folderApi.getChildren).mockResolvedValue(mockChildren);
            const store = useExplorerStore();

            await store.selectFolder('1');

            expect(store.selectedFolderId).toBe('1');
            expect(folderApi.getChildren).toHaveBeenCalledWith('1');
            expect(store.currentChildren).toEqual(mockChildren);
            expect(store.isLoading).toBe(false);
        });

        it('handles null id for root children', async () => {
            vi.mocked(folderApi.getChildren).mockResolvedValue(mockChildren);
            const store = useExplorerStore();

            await store.selectFolder(null);

            expect(store.selectedFolderId).toBeNull();
            expect(folderApi.getChildren).toHaveBeenCalledWith(null);
        });

        it('sets error on failure', async () => {
            vi.mocked(folderApi.getChildren).mockRejectedValue(new Error('Network error'));
            const store = useExplorerStore();

            await store.selectFolder('1');

            expect(store.error).toBe('Failed to load subfolders');
        });
    });

    describe('search', () => {
        it('calls folderApi.search with the query', async () => {
            const results: Folder[] = [mockChildren[1]];
            vi.mocked(folderApi.search).mockResolvedValue(results);
            const store = useExplorerStore();

            await store.search('report');

            expect(folderApi.search).toHaveBeenCalledWith('report');
            expect(store.currentChildren).toEqual(results);
        });

        it('clears results when query is empty and no folder is selected', async () => {
            const store = useExplorerStore();
            store.currentChildren = [...mockChildren];

            await store.search('');

            expect(folderApi.search).not.toHaveBeenCalled();
            expect(store.currentChildren).toEqual([]);
        });

        it('refetches selected folder children when query is cleared', async () => {
            vi.mocked(folderApi.getChildren).mockResolvedValue(mockChildren);
            const store = useExplorerStore();
            store.selectedFolderId = '1';

            await store.search('');

            expect(folderApi.getChildren).toHaveBeenCalledWith('1');
        });

        it('sets error on failure', async () => {
            vi.mocked(folderApi.search).mockRejectedValue(new Error('Search failed'));
            const store = useExplorerStore();

            await store.search('report');

            expect(store.error).toBe('Search failed');
        });
    });

    describe('createFolder', () => {
        const newFolder: Folder = {
            id: 'new-1',
            parentId: '1',
            name: 'New Folder',
            type: 'folder',
            mimeType: null,
            sizeBytes: null,
            createdAt: '2024-01-01',
            updatedAt: '2024-01-01',
        };

        it('appends the new folder to currentChildren', async () => {
            vi.mocked(folderApi.createFolder).mockResolvedValue(newFolder);
            vi.mocked(folderApi.getTree).mockResolvedValue(mockTree);
            const store = useExplorerStore();
            store.selectedFolderId = '1';
            store.currentChildren = [...mockChildren];

            await store.createFolder('New Folder');

            expect(folderApi.createFolder).toHaveBeenCalledWith('New Folder', '1');
            expect(store.currentChildren).toContainEqual(newFolder);
        });

        it('passes selectedFolderId as parentId', async () => {
            vi.mocked(folderApi.createFolder).mockResolvedValue(newFolder);
            vi.mocked(folderApi.getTree).mockResolvedValue(mockTree);
            const store = useExplorerStore();
            store.selectedFolderId = 'specific-parent';

            await store.createFolder('Test');

            expect(folderApi.createFolder).toHaveBeenCalledWith('Test', 'specific-parent');
        });

        it('refreshes the tree after creating a folder', async () => {
            vi.mocked(folderApi.createFolder).mockResolvedValue(newFolder);
            vi.mocked(folderApi.getTree).mockResolvedValue(mockTree);
            const store = useExplorerStore();

            await store.createFolder('New Folder');

            expect(folderApi.getTree).toHaveBeenCalledOnce();
        });

        it('sets error on failure', async () => {
            vi.mocked(folderApi.createFolder).mockRejectedValue(new Error('Server error'));
            const store = useExplorerStore();

            await store.createFolder('Bad Folder');

            expect(store.error).toBe('Failed to create folder');
            expect(store.isLoading).toBe(false);
        });
    });
});
