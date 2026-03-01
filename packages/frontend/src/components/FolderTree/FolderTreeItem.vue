<script setup lang="ts">
import { ref, computed } from 'vue';
import { TreeFolder } from '../../types';
import { ChevronRight, ChevronDown, Folder, FileText } from 'lucide-vue-next';

const props = defineProps<{
  folder: TreeFolder;
  depth: number;
  selectedId: string | null;
}>();

const emit = defineEmits<{
  (e: 'select', id: string): void;
}>();

const isExpanded = ref(false);

const isSelected = computed(() => props.folder.id === props.selectedId);

const toggleExpand = (event: Event) => {
  event.stopPropagation();
  if (props.folder.type === 'folder' && props.folder.children.length > 0) {
    isExpanded.value = !isExpanded.value;
  }
};

const handleSelect = () => {
  if (props.folder.type === 'folder') {
    emit('select', props.folder.id);
  }
};

const hasChildren = computed(() => props.folder.children.length > 0);
</script>

<template>
  <div class="folder-wrapper">
    <div 
      class="folder-item" 
      :class="{ 'is-selected': isSelected }"
      :style="{ paddingLeft: `${depth * 1.5 + 0.75}rem` }"
      @click="handleSelect"
    >
      <div class="icon-spacer" @click="toggleExpand">
        <component 
          :is="isExpanded ? ChevronDown : ChevronRight" 
          v-if="hasChildren"
          class="toggle-icon"
          :size="16"
        />
      </div>
      
      <component 
        :is="folder.type === 'folder' ? Folder : FileText" 
        class="type-icon"
        :class="folder.type"
        :size="18"
      />
      
      <span class="folder-name">{{ folder.name }}</span>
    </div>

    <div v-if="isExpanded && hasChildren" class="folder-children">
      <FolderTreeItem
        v-for="child in folder.children"
        :key="child.id"
        :folder="child"
        :depth="depth + 1"
        :selected-id="selectedId"
        @select="id => emit('select', id)"
      />
    </div>
  </div>
</template>

<style scoped>
.folder-item {
  display: flex;
  align-items: center;
  padding: 0.4rem 0.75rem;
  cursor: pointer;
  user-select: none;
  transition: background-color 0.15s ease;
  font-size: 0.9rem;
}

.folder-item:hover {
  background-color: var(--hover-bg);
}

.folder-item.is-selected {
  background-color: var(--accent-soft);
  color: var(--accent);
  font-weight: 500;
}

.icon-spacer {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.toggle-icon {
  color: var(--text-muted);
}

.type-icon {
  margin-right: 8px;
}

.type-icon.folder {
  color: #fbbf24;
  fill: #fef3c7;
}

.type-icon.file {
  color: var(--text-muted);
}

.folder-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
