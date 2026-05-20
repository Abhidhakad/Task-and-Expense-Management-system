import { create } from 'zustand';
import api from '../api/axios';

const useProjectStore = create((set, get) => ({
  projects: [],
  currentProject: null,
  managers: [],
  pagination: null,
  loading: false,

  fetchProjects: async (params = {}) => {
    set({ loading: true });
    try {
      const { data } = await api.get('/projects', { params });
      set({ projects: data.data, pagination: data.pagination, loading: false });
      return data;
    } catch {
      set({ loading: false });
      throw null;
    }
  },

  fetchProject: async (id) => {
    const { data } = await api.get(`/projects/${id}`);
    set({ currentProject: data.data });
    return data.data;
  },

  createProject: async (payload) => {
    const { data } = await api.post('/projects', payload);
    return data.data;
  },

  updateProject: async (id, payload) => {
    const { data } = await api.put(`/projects/${id}`, payload);
    set({ currentProject: data.data });
    return data.data;
  },

  deleteProject: async (id) => {
    await api.delete(`/projects/${id}`);
  },

  fetchManagers: async () => {
    try {
      const { data } = await api.get('/users', { params: { role: 'MANAGER', limit: 50 } });
      set({ managers: data.data || [] });
    } catch {
      // handled
    }
  },

  clearCurrent: () => set({ currentProject: null }),
}));

export default useProjectStore;
