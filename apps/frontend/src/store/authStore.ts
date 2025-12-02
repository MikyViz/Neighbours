import { create } from 'zustand';
import { User } from 'firebase/auth';

interface AuthState {
  user: User | null;
  profile: any | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setProfile: (profile: any | null) => void;
  setLoading: (isLoading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>(set => ({
  user: null,
  profile: null,
  isLoading: true,
  setUser: user => set({ user }),
  setProfile: profile => set({ profile }),
  setLoading: isLoading => set({ isLoading }),
  logout: () => {
    localStorage.removeItem('accessToken');
    set({ user: null, profile: null });
  },
}));
