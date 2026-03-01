<script setup lang="ts">
import { useExplorerStore } from '../../stores/explorerStore';
import { Folder, FileText, Trash2, Edit2, Check, X } from 'lucide-vue-next';
import { ref, nextTick } from 'vue';

const store = useExplorerStore();

const editingId = ref<string | null>(null);
const editName = ref('');
const inputRef = ref<HTMLInputElement | null>(null);

const formatSize = (bytes: number | null) => {
  if (bytes === null) return '-';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
};

const startEdit = (id: string, currentName: string) => {
  editingId.value = id;
  editName.value = currentName;
  nextTick(() => {
    inputRef.value?.focus();
  });
};

const cancelEdit = () => {
  editingId.value = null;
  editName.value = '';
};

const confirmEdit = async (id: string) => {
  if (editName.value.trim() && editName.value !== store.currentChildren.find(c => c.id === id)?.name) {
    await store.renameFolder(id, editName.value);
  }
  cancelEdit();
};

const handleDelete = async (id: string, name: string) => {
  if (confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
    await store.deleteFolder(id);
  }
};
</script>

<template>
  <div class="grid-container">
    <div v-if="store.currentChildren.length === 0" class="empty-state">
      {{ store.selectedFolderId ? 'This folder is empty' : 'Select a folder to view its contents' }}
    </div>

    <div v-else class="content-table">
      <div class="table-header">
        <div class="col-name">Name</div>
        <div class="col-type">Type</div>
        <div class="col-size">Size</div>
        <div class="col-actions"></div>
      </div>
      
      <div 
        v-for="item in store.currentChildren" 
        :key="item.id" 
        class="table-row"
        @dblclick="item.type === 'folder' ? store.selectFolder(item.id) : null"
      >
        <div class="col-name">
          <component 
            :is="item.type === 'folder' ? Folder : FileText" 
            class="item-icon" 
            :class="item.type"
            :size="20"
          />
          <div v-if="editingId === item.id" class="edit-container" @click.stop>
            <input 
              ref="inputRef"
              v-model="editName"
              class="edit-input"
              @keydown.enter="confirmEdit(item.id)"
              @keydown.esc="cancelEdit"
              @blur="cancelEdit"
            />
          </div>
          <span v-else class="item-name">{{ item.name }}</span>
        </div>
        <div class="col-type">{{ item.mimeType || (item.type === 'folder' ? 'Folder' : 'File') }}</div>
        <div class="col-size">{{ formatSize(item.sizeBytes) }}</div>
        <div class="col-actions">
          <div class="action-buttons" v-if="editingId !== item.id">
            <button class="action-btn edit-btn" @click.stop="startEdit(item.id, item.name)" title="Rename">
              <Edit2 :size="16" />
            </button>
            <button class="action-btn delete-btn" @click.stop="handleDelete(item.id, item.name)" title="Delete">
              <Trash2 :size="16" />
            </button>
          </div>
          <div class="action-buttons" v-else>
            <button class="action-btn confirm-btn" @mousedown.prevent="confirmEdit(item.id)" title="Save">
              <Check :size="16" />
            </button>
            <button class="action-btn cancel-btn" @mousedown.prevent="cancelEdit" title="Cancel">
              <X :size="16" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.grid-container {
  width: 100%;
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  color: var(--text-muted);
  font-style: italic;
}

.content-table {
  width: 100%;
}

.table-header {
  display: flex;
  padding: 0.75rem 0.5rem;
  border-bottom: 2px solid var(--border-color);
  font-weight: 600;
  color: var(--text-muted);
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.table-row {
  display: flex;
  padding: 0.75rem 0.5rem;
  border-bottom: 1px solid var(--border-color);
  align-items: center;
  cursor: default;
  transition: background-color 0.1s ease;
}

.table-row:hover {
  background-color: var(--hover-bg);
}

.col-name { flex: 2; display: flex; align-items: center; overflow: hidden; }
.col-type { flex: 1; color: var(--text-muted); font-size: 0.9rem; }
.col-size { flex: 0.5; text-align: right; color: var(--text-muted); font-size: 0.9rem; }
.col-actions { flex: 0.5; display: flex; justify-content: flex-end; align-items: center; opacity: 0; transition: opacity 0.2s;}

.table-row:hover .col-actions, .col-actions:focus-within {
  opacity: 1;
}

.action-buttons {
  display: flex;
  gap: 0.25rem;
}

.action-btn {
  background: none;
  border: none;
  padding: 0.4rem;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  transition: all 0.15s ease;
}

.action-btn:hover {
  background-color: var(--border-color);
  color: var(--text-main);
}

.delete-btn:hover {
  color: #ef4444;
  background-color: #fef2f2;
}

.confirm-btn { color: #10b981; }
.confirm-btn:hover { background-color: #ecfdf5; }

.edit-container {
  flex: 1;
  display: flex;
  margin-right: 1rem;
}

.edit-input {
  width: 100%;
  padding: 0.2rem 0.4rem;
  border: 1px solid var(--accent);
  border-radius: 4px;
  font-size: 0.95rem;
  outline: none;
  background-color: var(--bg-surface);
  color: var(--text-main);
}

.item-icon { margin-right: 12px; }
.item-icon.folder { color: #fbbf24; fill: #fef3c7; }
.item-icon.file { color: var(--accent); }

.item-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
