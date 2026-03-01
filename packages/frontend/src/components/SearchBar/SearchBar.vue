<script setup lang="ts">
import { ref, watch } from 'vue';
import { Search, X } from 'lucide-vue-next';
import { useExplorerStore } from '../../stores/explorerStore';

const store = useExplorerStore();
const query = ref('');
let debounceTimer: any = null;

watch(query, (newVal) => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    store.search(newVal);
  }, 300);
});

const clearSearch = () => {
  query.value = '';
};
</script>

<template>
  <div class="search-container">
    <Search class="search-icon" size="18" />
    <input 
      v-model="query" 
      type="text" 
      placeholder="Search files and folders..." 
      class="search-input"
    />
    <button v-if="query" class="clear-btn" @click="clearSearch">
      <X size="16" />
    </button>
  </div>
</template>

<style scoped>
.search-container {
  position: relative;
  display: flex;
  align-items: center;
  width: 350px;
  background-color: var(--hover-bg);
  border-radius: 8px;
  padding: 0 0.75rem;
}

.search-icon {
  color: var(--text-muted);
  margin-right: 8px;
}

.search-input {
  flex: 1;
  background: transparent;
  border: none;
  padding: 0.6rem 0;
  font-family: inherit;
  font-size: 0.9rem;
  color: var(--text-main);
  outline: none;
}

.clear-btn {
  background: transparent;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
}

.clear-btn:hover {
  color: var(--text-main);
}
</style>
