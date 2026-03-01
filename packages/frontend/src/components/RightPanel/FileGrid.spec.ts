import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia, defineStore } from 'pinia';
import FileGrid from '@/components/RightPanel/FileGrid.vue';
import { useExplorerStore } from '@/stores/explorerStore';
import type { Folder } from '@/types';

vi.mock('@/api/folderApi', () => ({
    folderApi: {
        getTree: vi.fn(),
        getChildren: vi.fn(),
        search: vi.fn(),
    },
}));

const folderItem: Folder = {
    id: '1',
    parentId: null,
    name: 'Work',
    type: 'folder',
    mimeType: null,
    sizeBytes: null,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
};

const fileItem: Folder = {
    id: '2',
    parentId: '1',
    name: 'report.pdf',
    type: 'file',
    mimeType: 'application/pdf',
    sizeBytes: 102400,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
};

function mountGrid() {
    setActivePinia(createPinia());
    return mount(FileGrid, {
        global: { plugins: [], stubs: { 'lucide-vue-next': true } },
    });
}

describe('FileGrid', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('shows "Select a folder" message when no folder is selected and no children', () => {
        const wrapper = mountGrid();
        const store = useExplorerStore();
        store.selectedFolderId = null;
        store.currentChildren = [];
        expect(wrapper.text()).toContain('Select a folder to view its contents');
    });

    it('shows "This folder is empty" when a folder is selected but has no children', async () => {
        const wrapper = mountGrid();
        const store = useExplorerStore();
        store.selectedFolderId = '1';
        store.currentChildren = [];
        await wrapper.vm.$nextTick();
        expect(wrapper.text()).toContain('This folder is empty');
    });

    it('renders table rows for each child', async () => {
        const wrapper = mountGrid();
        const store = useExplorerStore();
        store.currentChildren = [folderItem, fileItem];
        await wrapper.vm.$nextTick();
        expect(wrapper.findAll('.table-row')).toHaveLength(2);
    });

    it('displays child names in the table', async () => {
        const wrapper = mountGrid();
        const store = useExplorerStore();
        store.currentChildren = [folderItem, fileItem];
        await wrapper.vm.$nextTick();
        expect(wrapper.text()).toContain('Work');
        expect(wrapper.text()).toContain('report.pdf');
    });

    describe('formatSize helper', () => {
        it('shows "-" for null size', async () => {
            const wrapper = mountGrid();
            const store = useExplorerStore();
            store.currentChildren = [folderItem]; // sizeBytes: null
            await wrapper.vm.$nextTick();
            expect(wrapper.text()).toContain('-');
        });

        it('shows KB for sizes between 1024 and 1MB', async () => {
            const wrapper = mountGrid();
            const store = useExplorerStore();
            store.currentChildren = [fileItem]; // 102400 bytes → 100.0 KB
            await wrapper.vm.$nextTick();
            expect(wrapper.text()).toContain('100.0 KB');
        });

        it('shows MB for sizes >= 1MB', async () => {
            const wrapper = mountGrid();
            const store = useExplorerStore();
            store.currentChildren = [{
                ...fileItem,
                sizeBytes: 2048000,
            }];
            await wrapper.vm.$nextTick();
            expect(wrapper.text()).toContain('2.0 MB');
        });

        it('shows bytes for sizes < 1024', async () => {
            const wrapper = mountGrid();
            const store = useExplorerStore();
            store.currentChildren = [{ ...fileItem, sizeBytes: 512 }];
            await wrapper.vm.$nextTick();
            expect(wrapper.text()).toContain('512 B');
        });
    });
});
