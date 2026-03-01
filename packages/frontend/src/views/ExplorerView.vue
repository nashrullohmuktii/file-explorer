<script setup lang="ts">
import FolderTree from '../components/FolderTree/FolderTree.vue';
import FileGrid from '../components/RightPanel/FileGrid.vue';
import SearchBar from '../components/SearchBar/SearchBar.vue';
import NewFolderButton from '../components/RightPanel/NewFolderButton.vue';
import { useExplorerStore } from '../stores/explorerStore';

const store = useExplorerStore();

const handleNewFolder = async (name: string) => {
  await store.createFolder(name);
};
</script>

<template>
  <div class="explorer-container">
    <aside class="left-panel">
      <div class="panel-title">Folders</div>
      <FolderTree />
    </aside>
    
    <main class="right-panel">
      <header class="explorer-header">
        <SearchBar />
        <div class="header-actions">
          <NewFolderButton
            v-if="store.selectedFolderId !== null"
            @confirm="handleNewFolder"
          />
          <div class="status-info" v-if="store.isLoading">Updating...</div>
        </div>
      </header>
      
      <section class="explorer-content">
        <FileGrid />
      </section>
    </main>
  </div>
</template>

<style scoped>
.panel-title {
  padding: 0 1.5rem 1rem;
  font-weight: 700;
  font-size: 1.1rem;
  color: var(--text-main);
  border-bottom: 1px solid var(--border-color);
  margin-bottom: 1rem;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.status-info {
  font-size: 0.8rem;
  color: var(--accent);
  font-weight: 500;
}
</style>
