import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { StudentProfile } from '@/lib/types';
import { DEFAULT_STUDENT_PROFILE } from '@/lib/guardianAnimals';

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  role?: string;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  profile: StudentProfile;
  setAuth: (user: AuthUser | null, token: string | null) => void;
  updateProfile: (updates: Partial<StudentProfile>) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      profile: DEFAULT_STUDENT_PROFILE,

      setAuth: (user, token) =>
        set({
          user,
          token,
          isAuthenticated: Boolean(user && token),
          isLoading: false,
        }),

      updateProfile: (updates) =>
        set((state) => ({
          profile: { ...state.profile, ...updates },
        })),

      logout: () =>
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        }),
    }),
    {
      name: 'argus-auth-storage',
      version: 1,
      migrate: (persisted: any) => {
        if (
          persisted?.user?.id === 'usr_default_demo' ||
          persisted?.user?.id === 'demo-student-2026' ||
          (typeof persisted?.token === 'string' &&
            (persisted.token.startsWith('jwt_mock_') ||
              persisted.token.startsWith('token_demo_')))
        ) {
          return {
            ...persisted,
            user: null,
            token: null,
            isAuthenticated: false,
          };
        }
        return persisted;
      },
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        profile: state.profile,
      }),
    }
  )
);
