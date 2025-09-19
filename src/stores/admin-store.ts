import { create } from 'zustand';

interface Admin {
  id: string;
  email: string;
  name?: string;
}

interface AdminState {
  admin: Admin | null;
  isLoading: boolean;
  fetched: boolean;
  fetchAdmin: () => Promise<void>;
  clear: () => void;
}

export const useAdminStore = create<AdminState>((set, get) => ({
  admin: null,
  isLoading: false,
  fetched: false,
  fetchAdmin: async () => {
    const { fetched, isLoading } = get();
    if (fetched || isLoading) return;
    set({ isLoading: true });
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        set({ admin: data.admin ?? null });
      }
    } catch (_e) {
      // noop
    } finally {
      set({ isLoading: false, fetched: true });
    }
  },
  clear: () => set({ admin: null, fetched: false })
}));
