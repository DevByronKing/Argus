import { useAuthStore } from '@/store/useAuthStore';
import { SupabaseService } from '@/lib/supabaseService';

const STORAGE_KEYS_TO_CLEAR = [
  'argus-auth-storage',
  'argus_plan',
  'aprovalens_plan',
];

/**
 * Encerra completamente a sessão do usuário:
 * 1. Limpa o estado em memória imediatamente (Zustand).
 * 2. Revoga a sessão no Supabase Auth e limpa cookies httpOnly via /api/auth/logout.
 * 3. Remove chaves de sessão/plano do localStorage.
 * 4. Recarrega a raiz para descartar qualquer estado em memória (ex.: flags admin).
 */
export async function performFullSignOut(): Promise<void> {
  useAuthStore.getState().logout();

  await Promise.allSettled([
    SupabaseService.signOut(),
    fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
      cache: 'no-store',
    }),
  ]);

  try {
    for (const key of STORAGE_KEYS_TO_CLEAR) {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignora falhas de acesso ao localStorage (ex.: modo privado restrito)
  }

  if (typeof window !== 'undefined') {
    window.location.assign('/');
  }
}
