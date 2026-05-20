import { create } from 'zustand';
import api from '../api/axios';

const useDashboardStore = create((set) => ({
  data: null,
  loading: false,
  lastFetched: null,

  fetchDashboard: async (force = false) => {
    const { lastFetched } = useDashboardStore.getState();
    if (!force && lastFetched && Date.now() - lastFetched < 30000) return;

    set({ loading: true });
    try {
      const { data: res } = await api.get('/dashboard');
      set({ data: res.data, loading: false, lastFetched: Date.now() });
    } catch {
      set({ loading: false });
    }
  },
}));

export default useDashboardStore;
