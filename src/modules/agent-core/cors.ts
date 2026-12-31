const PRODUCTION_AGENT_ORIGINS = [
  'https://argus.app.br',
  'https://tutor.argus.app.br',
  'https://argus.ia',
  'https://argus-edu.vercel.app',
  'capacitor://localhost',
  'ionic://localhost',
  'http://localhost',
  'http://localhost:8081',
  'http://localhost:19006',
  'http://127.0.0.1:8081',
  'http://127.0.0.1:19006',
];

const DEV_AGENT_ORIGINS = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:3001',
];

function normalizeOrigin(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  return raw.trim().replace(/\/+$/, '').toLowerCase() || null;
}

export function getAllowedAgentOrigins(): Set<string> {
  const allowed = new Set<string>(PRODUCTION_AGENT_ORIGINS.map((o) => o.toLowerCase()));

  const envAppUrl = normalizeOrigin(process.env.NEXT_PUBLIC_APP_URL);
  if (envAppUrl) allowed.add(envAppUrl);

  const envAgentUrl = normalizeOrigin(process.env.NEXT_PUBLIC_AGENT_APP_URL);
  if (envAgentUrl) allowed.add(envAgentUrl);

  if (process.env.NODE_ENV !== 'production') {
    for (const devOrigin of DEV_AGENT_ORIGINS) {
      allowed.add(devOrigin.toLowerCase());
    }
  }

  return allowed;
}

/**
 * Resolve cabeçalhos CORS estritos (nunca wildcard `*`) para os apps oficiais e origens Capacitor.
 */
export function resolveAgentCorsHeaders(origin: string | null): Record<string, string> {
  const normalized = normalizeOrigin(origin);
  const allowed = getAllowedAgentOrigins();

  if (normalized && allowed.has(normalized)) {
    return {
      'Access-Control-Allow-Origin': normalized,
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Argus-App-Origin',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    };
  }

  return { Vary: 'Origin' };
}
