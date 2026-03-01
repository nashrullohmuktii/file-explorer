import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import SearchBar from '@/components/SearchBar/SearchBar.vue';
import { useExplorerStore } from '@/stores/explorerStore';

vi.mock('@/api/folderApi', () => ({
    folderApi: {
        getTree: vi.fn(),
        getChildren: vi.fn(),
        search: vi.fn(),
    },
}));

function mountSearchBar() {
    setActivePinia(createPinia());
    return mount(SearchBar, {
        global: { stubs: { 'lucide-vue-next': true } },
    });
}

describe('SearchBar', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('renders the search input', () => {
        const wrapper = mountSearchBar();
        expect(wrapper.find('input').exists()).toBe(true);
    });

    it('does not show clear button when input is empty', () => {
        const wrapper = mountSearchBar();
        expect(wrapper.find('.clear-btn').exists()).toBe(false);
    });

    it('shows the clear button when input has text', async () => {
        const wrapper = mountSearchBar();
        await wrapper.find('input').setValue('hello');
        expect(wrapper.find('.clear-btn').exists()).toBe(true);
    });

    it('clears the input when clear button is clicked', async () => {
        const wrapper = mountSearchBar();
        const input = wrapper.find('input');
        await input.setValue('test');
        await wrapper.find('.clear-btn').trigger('click');
        expect((input.element as HTMLInputElement).value).toBe('');
    });

    it('calls store.search after the debounce delay', async () => {
        const wrapper = mountSearchBar();
        const store = useExplorerStore();
        store.search = vi.fn();

        await wrapper.find('input').setValue('report');

        // Before debounce fires — should NOT have been called
        expect(store.search).not.toHaveBeenCalled();

        vi.advanceTimersByTime(300);
        await wrapper.vm.$nextTick();

        expect(store.search).toHaveBeenCalledWith('report');
    });

    it('debounces rapid keystrokes and only calls search once', async () => {
        const wrapper = mountSearchBar();
        const store = useExplorerStore();
        store.search = vi.fn();

        const input = wrapper.find('input');
        await input.setValue('r');
        await input.setValue('re');
        await input.setValue('rep');

        vi.advanceTimersByTime(300);
        await wrapper.vm.$nextTick();

        expect(store.search).toHaveBeenCalledOnce();
        expect(store.search).toHaveBeenCalledWith('rep');
    });
});
