import axios from 'axios';
import { Folder, TreeFolder } from '../types';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
});

export const folderApi = {
    getTree: async (): Promise<TreeFolder[]> => {
        const { data } = await api.get<TreeFolder[]>('/folders/tree');
        return data;
    },
    getChildren: async (id: string | null): Promise<Folder[]> => {
        const url = id ? `/folders/${id}/children` : '/folders/root/children';
        const { data } = await api.get<Folder[]>(url);
        return data;
    },
    search: async (query: string): Promise<Folder[]> => {
        const { data } = await api.get<Folder[]>(`/folders/search?q=${query}`);
        return data;
    },
    createFolder: async (name: string, parentId: string | null): Promise<Folder> => {
        const { data } = await api.post<Folder>('/folders', { name, parentId });
        return data;
    },
    renameFolder: async (id: string, name: string): Promise<Folder> => {
        const { data } = await api.patch<Folder>(`/folders/${id}`, { name });
        return data;
    },
    deleteFolder: async (id: string): Promise<void> => {
        await api.delete(`/folders/${id}`);
    },
};
