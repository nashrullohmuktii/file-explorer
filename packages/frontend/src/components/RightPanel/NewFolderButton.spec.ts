import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import NewFolderButton from '@/components/RightPanel/NewFolderButton.vue';

describe('NewFolderButton', () => {
    it('shows the trigger button by default', () => {
        const wrapper = mount(NewFolderButton);
        expect(wrapper.find('.new-folder-btn').exists()).toBe(true);
        expect(wrapper.find('.new-folder-input-row').exists()).toBe(false);
    });

    it('switches to input mode when trigger button is clicked', async () => {
        const wrapper = mount(NewFolderButton, { attachTo: document.body });
        await wrapper.find('.new-folder-btn').trigger('click');
        expect(wrapper.find('.new-folder-input-row').exists()).toBe(true);
        expect(wrapper.find('.new-folder-btn').exists()).toBe(false);
        wrapper.unmount();
    });

    it('emits "confirm" with the folder name when confirm button is clicked', async () => {
        const wrapper = mount(NewFolderButton, { attachTo: document.body });
        await wrapper.find('.new-folder-btn').trigger('click');
        await wrapper.find('.folder-name-input').setValue('My New Folder');
        await wrapper.find('.confirm-btn').trigger('click');

        expect(wrapper.emitted('confirm')).toBeTruthy();
        expect(wrapper.emitted('confirm')![0]).toEqual(['My New Folder']);
        wrapper.unmount();
    });

    it('emits "confirm" when Enter key is pressed', async () => {
        const wrapper = mount(NewFolderButton, { attachTo: document.body });
        await wrapper.find('.new-folder-btn').trigger('click');
        await wrapper.find('.folder-name-input').setValue('Enter Folder');
        await wrapper.find('.folder-name-input').trigger('keydown', { key: 'Enter' });

        expect(wrapper.emitted('confirm')).toBeTruthy();
        expect(wrapper.emitted('confirm')![0]).toEqual(['Enter Folder']);
        wrapper.unmount();
    });

    it('trims whitespace from the folder name', async () => {
        const wrapper = mount(NewFolderButton, { attachTo: document.body });
        await wrapper.find('.new-folder-btn').trigger('click');
        await wrapper.find('.folder-name-input').setValue('  Trimmed Name  ');
        await wrapper.find('.confirm-btn').trigger('click');

        expect(wrapper.emitted('confirm')![0]).toEqual(['Trimmed Name']);
        wrapper.unmount();
    });

    it('does not emit "confirm" when name is empty', async () => {
        const wrapper = mount(NewFolderButton, { attachTo: document.body });
        await wrapper.find('.new-folder-btn').trigger('click');
        await wrapper.find('.folder-name-input').setValue('');
        await wrapper.find('.confirm-btn').trigger('click');

        expect(wrapper.emitted('confirm')).toBeFalsy();
        wrapper.unmount();
    });

    it('returns to button mode and emits "cancel" when Escape is pressed', async () => {
        const wrapper = mount(NewFolderButton, { attachTo: document.body });
        await wrapper.find('.new-folder-btn').trigger('click');
        await wrapper.find('.folder-name-input').trigger('keydown', { key: 'Escape' });

        expect(wrapper.emitted('cancel')).toBeTruthy();
        expect(wrapper.find('.new-folder-btn').exists()).toBe(true);
        wrapper.unmount();
    });

    it('returns to button mode when cancel button is clicked', async () => {
        const wrapper = mount(NewFolderButton, { attachTo: document.body });
        await wrapper.find('.new-folder-btn').trigger('click');
        await wrapper.find('.cancel-btn').trigger('click');

        expect(wrapper.emitted('cancel')).toBeTruthy();
        expect(wrapper.find('.new-folder-btn').exists()).toBe(true);
        wrapper.unmount();
    });

    it('clears the input field after confirming', async () => {
        const wrapper = mount(NewFolderButton, { attachTo: document.body });
        await wrapper.find('.new-folder-btn').trigger('click');
        await wrapper.find('.folder-name-input').setValue('Folder A');
        await wrapper.find('.confirm-btn').trigger('click');

        // Re-open and check input is cleared
        await wrapper.find('.new-folder-btn').trigger('click');
        expect((wrapper.find('.folder-name-input').element as HTMLInputElement).value).toBe('');
        wrapper.unmount();
    });
});
