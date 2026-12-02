/**
 * Catálogo Oficial Google Gemini API — Somente Modelos com Free Tier Ativo (Dezembro/2026)
 * Política Argus: habilitamos exclusivamente modelos oficiais com Free Tier ativo no Google AI Studio,
 * garantindo execução real sem bloqueio HTTP 403/429 para chaves gratuitas e alinhamento total com o selo da interface.
 *
 * - Família Gemini 4 (Free Tier + Paid Tier):
 *   • gemini-4-hydrogen (Default General-Purpose V4 — contexto unificado 1M)
 * - Família Gemini 3.x (Free Tier + Paid Tier):
 *   • gemini-3.8-flash (Fast General & Agents)
 *   • gemini-3.6-flash (Fast Flash)
 *   • gemini-3.5-flash-lite (High-Volume / Batch Low-Cost)
 * - Família Voz / Áudio Nativo:
 *   • gemini-3.8-live / gemini-3.8-live-extended-thinking (Prova Oral bidirecional)
 *   • gemini-3.8-flash-tts / gemini-3.8-flash-lite-tts (Áudio-Artigos Vade Mecum)
 *   • gemini-3.5-transcribe (Speech-to-Text)
 *
 * Modelos Paid-Only (ex.: gemini-4-carbon, gemini-4-neon, gemini-4-argon) e descontinuados
 * (gemini-2.5-pro, gemini-2.5-flash, gemini-2.0-flash) não entram na cascata ativa.
 */

export const DEFAULT_GEMINI_MODEL = 'gemini-4-hydrogen';
export const GEMINI_FAST_V4_MODEL = 'gemini-4-hydrogen';
export const GEMINI_FLASH_MODEL = 'gemini-3.8-flash';
export const GEMINI_BATCH_LITE_MODEL = 'gemini-3.5-flash-lite';

export const GEMINI_AUDIO_MODELS = {
  tts: 'gemini-3.8-flash-tts',
  ttsLite: 'gemini-3.8-flash-lite-tts',
  liveVoice: 'gemini-3.8-live',
  liveExtendedThinking: 'gemini-3.8-live-extended-thinking',
  transcribe: 'gemini-3.5-transcribe',
} as const;

export const AVAILABLE_GEMINI_CATALOG = [
  { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen', role: 'Motor Geral V4 (Free Tier Ativo • Elite/Black & Padrão)' },
  { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash', role: 'Fast General & Agents (Free Tier Ativo • PRO/Passe)' },
  { id: 'gemini-3.6-flash', label: 'Gemini 3.6 Flash', role: 'Fast Flash (Free Tier Ativo • Fallback)' },
  { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite', role: 'Ultra-Low Cost & High Throughput (Free Tier Ativo)' },
] as const;

/**
 * Cascata 100% Free-Tier compatível no Google AI Studio (Dezembro/2026).
 */
export const GEMINI_FALLBACK_MODELS = [
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
] as const;

const ALLOWED_FREE_TIER_MODELS = new Set<string>(GEMINI_FALLBACK_MODELS);

export function getGeminiCandidateModels(preferred?: string): string[] {
  const normalizedPreferred =
    preferred === 'none' || !preferred?.trim() ? undefined : preferred.trim();
  const envModel = process.env.GEMINI_MODEL?.trim();

  const rawCandidates = [normalizedPreferred, envModel, ...GEMINI_FALLBACK_MODELS].filter(
    (m): m is string => Boolean(m && m.trim())
  );

  // Garante somente modelos gratuitos/habilitados do catálogo Free-Tier e fallback imediato caso haja valor legado
  const filtered = rawCandidates
    .map((m) => m.trim())
    .filter((m) => ALLOWED_FREE_TIER_MODELS.has(m));

  return Array.from(new Set([...filtered, ...GEMINI_FALLBACK_MODELS]));
}

/**
 * Extrai apenas os blocos de resposta final da API Gemini (ignorando partes internas `thought: true`),
 * evitando erro de JSON vazio/corrompido nos modelos com raciocínio Gemini 3.x / Gemini 4.
 */
export function extractGeminiTextFromResponse(payload: any): string {
  const parts = payload?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return '';

  const nonThoughtText = parts
    .filter((p: any) => p && !p.thought && typeof p.text === 'string')
    .map((p: any) => p.text)
    .join('')
    .trim();

  if (nonThoughtText) return nonThoughtText;

  return parts
    .filter((p: any) => p && typeof p.text === 'string')
    .map((p: any) => p.text)
    .join('')
    .trim();
}

/**
 * Faz parse seguro de JSON retornado pelo Gemini, removendo eventuais blocos markdown ```json ... ```.
 */
export function parseGeminiJsonPayload<T = any>(rawText: string): T {
  const cleaned = rawText
    .replace(/^\s*```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned) as T;
}
