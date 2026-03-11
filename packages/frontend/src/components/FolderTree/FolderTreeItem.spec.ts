import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import FolderTreeItem from '@/components/FolderTree/FolderTreeItem.vue';
import type { TreeFolder } from '@/types';

const folderWithChildren: TreeFolder = {
    id: 'f1',
    parentId: null,
    name: 'Documents',
    type: 'folder',
    mimeType: null,
    sizeBytes: null,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
    children: [
        {
            id: 'f2',
            parentId: 'f1',
            name: 'Work',
            type: 'folder',
            mimeType: null,
            sizeBytes: null,
            createdAt: '2024-01-01',
            updatedAt: '2024-01-01',
            children: [],
        },
    ],
};

const fileFolder: TreeFolder = {
    id: 'fi1',
    parentId: 'f1',
    name: 'report.pdf',
    type: 'file',
    mimeType: 'application/pdf',
    sizeBytes: 1024,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
    children: [],
};

const emptyFolder: TreeFolder = {
    ...folderWithChildren,
    id: 'f3',
    name: 'Empty Folder',
    children: [],
};

function mountFolder(folder: TreeFolder, selectedId: string | null = null) {
    setActivePinia(createPinia());
    return mount(FolderTreeItem, {
        props: { folder, depth: 0, selectedId },
        global: { stubs: { 'lucide-vue-next': true } },
    });
}

describe('FolderTreeItem', () => {
    it('renders the folder name', () => {
        const wrapper = mountFolder(folderWithChildren);
        expect(wrapper.text()).toContain('Documents');
    });

    it('applies is-selected class when selectedId matches', () => {
        const wrapper = mountFolder(folderWithChildren, 'f1');
        expect(wrapper.find('.folder-item').classes()).toContain('is-selected');
    });

    it('does not apply is-selected when selectedId does not match', () => {
        const wrapper = mountFolder(folderWithChildren, 'other-id');
        expect(wrapper.find('.folder-item').classes()).not.toContain('is-selected');
    });

    it('emits select event when a folder folder is clicked', async () => {
        const wrapper = mountFolder(folderWithChildren);
        await wrapper.find('.folder-item').trigger('click');
        expect(wrapper.emitted('select')).toBeTruthy();
        expect(wrapper.emitted('select')![0]).toEqual(['f1']);
    });

    it('does not emit select event when a file folder is clicked', async () => {
        const wrapper = mountFolder(fileFolder);
        await wrapper.find('.folder-item').trigger('click');
        expect(wrapper.emitted('select')).toBeFalsy();
    });

    it('hides children initially (collapsed)', () => {
        const wrapper = mountFolder(folderWithChildren);
        expect(wrapper.find('.folder-children').exists()).toBe(false);
    });

    it('reveals children after clicking the expand icon', async () => {
        const wrapper = mountFolder(folderWithChildren);
        await wrapper.find('.icon-spacer').trigger('click');
        expect(wrapper.find('.folder-children').exists()).toBe(true);
    });

    it('does not show expand icon for empty folders', () => {
        const wrapper = mountFolder(emptyFolder);
        // No ChevronRight/Down component since hasChildren is false
        const spacer = wrapper.find('.icon-spacer');
        expect(spacer.find('*').exists()).toBe(false);
    });
});
