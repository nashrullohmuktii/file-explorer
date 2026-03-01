<script setup lang="ts">
import { onMounted } from 'vue';
import { useExplorerStore } from '../../stores/explorerStore';
import FolderTreeItem from './FolderTreeItem.vue';

const store = useExplorerStore();

onMounted(() => {
  store.fetchTree();
});
</script>

<template>
  <div class="tree-container">
    <div v-if="store.isLoading && store.tree.length === 0" class="loading">
      Loading folders...
    </div>
    
    <FolderTreeItem
      v-for="folder in store.tree"
      :key="folder.id"
      :folder="folder"
      :depth="0"
      :selected-id="store.selectedFolderId"
      @select="id => store.selectFolder(id)"
    />
  </div>
</template>

<style scoped>
.tree-container {
  width: 100%;
}

.loading {
  padding: 1rem;
  color: var(--text-muted);
  font-style: italic;
  font-size: 0.85rem;
}
</style>
