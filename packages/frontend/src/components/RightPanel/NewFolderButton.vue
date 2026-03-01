<script setup lang="ts">
import { ref, nextTick } from 'vue';
import { FolderPlus, Check, X } from 'lucide-vue-next';

const emit = defineEmits<{
  (e: 'confirm', name: string): void;
  (e: 'cancel'): void;
}>();

const isEditing = ref(false);
const folderName = ref('');
const inputRef = ref<HTMLInputElement | null>(null);

const startEditing = async () => {
  isEditing.value = true;
  folderName.value = '';
  await nextTick();
  inputRef.value?.focus();
};

const confirm = () => {
  const name = folderName.value.trim();
  if (!name) return;
  emit('confirm', name);
  isEditing.value = false;
  folderName.value = '';
};

const cancel = () => {
  isEditing.value = false;
  folderName.value = '';
  emit('cancel');
};

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter') confirm();
  if (e.key === 'Escape') cancel();
};
</script>

<template>
  <div class="new-folder-wrapper">
    <!-- Trigger button -->
    <button v-if="!isEditing" class="new-folder-btn" @click="startEditing" title="New Folder">
      <FolderPlus :size="16" />
      <span>New Folder</span>
    </button>

    <!-- Inline input -->
    <div v-else class="new-folder-input-row">
      <input
        ref="inputRef"
        v-model="folderName"
        class="folder-name-input"
        type="text"
        placeholder="Folder name..."
        maxlength="255"
        @keydown="onKeydown"
      />
      <button class="action-btn confirm-btn" @click="confirm" title="Create" :disabled="!folderName.trim()">
        <Check :size="14" />
      </button>
      <button class="action-btn cancel-btn" @click="cancel" title="Cancel">
        <X :size="14" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.new-folder-wrapper {
  display: flex;
  align-items: center;
}

.new-folder-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0.45rem 0.9rem;
  background-color: var(--accent);
  color: #fff;
  border: none;
  border-radius: 7px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease, transform 0.1s ease;
  white-space: nowrap;
}

.new-folder-btn:hover {
  background-color: var(--accent-hover, #3b5fd4);
  transform: translateY(-1px);
}

.new-folder-btn:active {
  transform: translateY(0);
}

.new-folder-input-row {
  display: flex;
  align-items: center;
  gap: 4px;
  animation: slide-in 0.15s ease;
}

@keyframes slide-in {
  from { opacity: 0; transform: translateX(8px); }
  to   { opacity: 1; transform: translateX(0); }
}

.folder-name-input {
  padding: 0.4rem 0.7rem;
  border: 1.5px solid var(--accent);
  border-radius: 6px;
  background: var(--surface, #fff);
  color: var(--text-main);
  font-size: 0.85rem;
  font-family: inherit;
  outline: none;
  width: 180px;
  transition: border-color 0.15s;
}

.folder-name-input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.12s ease;
}

.confirm-btn {
  background-color: var(--accent);
  color: #fff;
}

.confirm-btn:hover:not(:disabled) {
  background-color: var(--accent-hover, #3b5fd4);
}

.confirm-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.cancel-btn {
  background-color: var(--hover-bg);
  color: var(--text-muted);
}

.cancel-btn:hover {
  background-color: var(--border-color);
}
</style>
