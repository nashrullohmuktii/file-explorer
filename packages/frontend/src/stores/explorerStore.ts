import { defineStore } from 'pinia';
import { ref } from 'vue';
import { Folder, TreeFolder } from '../types';
import { folderApi } from '../api/folderApi';

export const useExplorerStore = defineStore('explorer', () => {
    const tree = ref<TreeFolder[]>([]);
    const selectedFolderId = ref<string | null>(null);
    const currentChildren = ref<Folder[]>([]);
    const isLoading = ref(false);
    const error = ref<string | null>(null);

    const fetchTree = async () => {
        isLoading.value = true;
        try {
            tree.value = await folderApi.getTree();
        } catch (e) {
            error.value = 'Failed to load folder structure';
            console.error(e);
        } finally {
            isLoading.value = false;
        }
    };

    const selectFolder = async (id: string | null) => {
        selectedFolderId.value = id;
        isLoading.value = true;
        try {
            currentChildren.value = await folderApi.getChildren(id);
        } catch (e) {
            error.value = 'Failed to load subfolders';
            console.error(e);
        } finally {
            isLoading.value = false;
        }
    };

    const search = async (query: string) => {
        if (!query) {
            if (selectedFolderId.value) {
                await selectFolder(selectedFolderId.value);
            } else {
                currentChildren.value = [];
            }
            return;
        }

        isLoading.value = true;
        try {
            currentChildren.value = await folderApi.search(query);
        } catch (e) {
            error.value = 'Search failed';
            console.error(e);
        } finally {
            isLoading.value = false;
        }
    };

    const createFolder = async (name: string) => {
        isLoading.value = true;
        error.value = null;
        try {
            const newFolder = await folderApi.createFolder(name, selectedFolderId.value);
            currentChildren.value = [...currentChildren.value, newFolder];
            await fetchTree();
        } catch (e) {
            error.value = 'Failed to create folder';
            console.error(e);
        } finally {
            isLoading.value = false;
        }
    };

    const renameFolder = async (id: string, newName: string) => {
        isLoading.value = true;
        error.value = null;
        try {
            const updatedFolder = await folderApi.renameFolder(id, newName);
            const childIndex = currentChildren.value.findIndex(f => f.id === id);
            if (childIndex !== -1) {
                currentChildren.value[childIndex] = updatedFolder;
            }
            // Refresh tree to reflect new name in the left panel
            await fetchTree();
        } catch (e) {
            error.value = 'Failed to rename folder';
            console.error(e);
        } finally {
            isLoading.value = false;
        }
    };

    const deleteFolder = async (id: string) => {
        isLoading.value = true;
        error.value = null;
        try {
            await folderApi.deleteFolder(id);
            // Remove from currentChildren
            currentChildren.value = currentChildren.value.filter(f => f.id !== id);

            // If the deleted folder is currently selected, select its parent or root
            if (selectedFolderId.value === id) {
                // Find parent id by looking at the tree or just clear selection
                selectedFolderId.value = null;
                await selectFolder(null);
            }

            await fetchTree();
        } catch (e) {
            error.value = 'Failed to delete folder';
            console.error(e);
        } finally {
            isLoading.value = false;
        }
    };

    return {
        tree,
        selectedFolderId,
        currentChildren,
        isLoading,
        error,
        fetchTree,
        selectFolder,
        search,
        createFolder,
        renameFolder,
        deleteFolder,
    };
});
