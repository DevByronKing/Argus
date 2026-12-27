// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const mockSignOut = vi.fn().mockResolvedValue({ success: true });

vi.mock('@/lib/supabaseService', () => ({
  SupabaseService: {
    signOut: () => mockSignOut(),
  },
}));

import { useAuthStore } from '@/store/useAuthStore';
import { performFullSignOut } from '@/lib/signOut';

describe('Autenticação inicial e performFullSignOut', () => {
  const originalLocation = window.location;
  const assignSpy = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    useAuthStore.persist?.clearStorage?.();
    Object.defineProperty(window, 'location', {
      configurable: true,
      writable: true,
      value: { ...originalLocation, assign: assignSpy },
    });
  });

  afterEach(() => {
    Object.defineProperty(window, 'location', {
      configurable: true,
      writable: true,
      value: originalLocation,
    });
    vi.unstubAllGlobals();
  });

  it('inicia useAuthStore deslogado (sem usuário demo ou token mock)', () => {
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it('migração de persistência limpa sessões demo/mock legadas', async () => {
    const migrate = useAuthStore.persist?.getOptions()?.migrate;
    expect(typeof migrate).toBe('function');

    const cleanedDemo = await migrate!(
      {
        user: { id: 'usr_default_demo', email: 'concurseiro@argus.app.br' },
        token: 'jwt_mock_initial_session',
        isAuthenticated: true,
      },
      0
    );
    expect(cleanedDemo).toMatchObject({
      user: null,
      token: null,
      isAuthenticated: false,
    });

    const keptReal = await migrate!(
      {
        user: { id: 'uuid-real-123', email: 'real@exemplo.com' },
        token: 'real.jwt.token',
        isAuthenticated: true,
      },
      0
    );
    expect(keptReal).toMatchObject({
      user: { id: 'uuid-real-123', email: 'real@exemplo.com' },
      token: 'real.jwt.token',
      isAuthenticated: true,
    });
  });

  it('performFullSignOut limpa store, Supabase, cookies via API, localStorage e redireciona', async () => {
    const fetchSpy = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', fetchSpy);

    useAuthStore.getState().setAuth(
      { id: 'admin-1', email: 'admin@exemplo.com', name: 'Admin', role: 'admin' },
      'jwt.real.admin'
    );
    localStorage.setItem('argus_plan', 'elite');
    localStorage.setItem('aprovalens_plan', 'pro');
    localStorage.setItem('argus-auth-storage', '{"state":{"isAuthenticated":true}}');
    localStorage.setItem('unrelated_pref', 'keep-me');

    await performFullSignOut();

    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().token).toBeNull();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);

    expect(mockSignOut).toHaveBeenCalledTimes(1);
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/auth/logout',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        cache: 'no-store',
      })
    );

    expect(localStorage.getItem('argus_plan')).toBeNull();
    expect(localStorage.getItem('aprovalens_plan')).toBeNull();
    expect(localStorage.getItem('argus-auth-storage')).toBeNull();
    expect(localStorage.getItem('unrelated_pref')).toBe('keep-me');
    expect(assignSpy).toHaveBeenCalledWith('/');
  });
});
