export const DEFAULT_GEMINI_MODEL = 'gemini-3.6-flash';

export const GEMINI_FALLBACK_MODELS = [
  'gemini-3.6-flash',
  'gemini-3.8-flash',
  'gemini-3.5-flash',
  'gemini-2.5-flash',
] as const;

export function getGeminiCandidateModels(preferred?: string): string[] {
  return Array.from(
    new Set(
      [preferred, process.env.GEMINI_MODEL, ...GEMINI_FALLBACK_MODELS]
        .filter((m): m is string => Boolean(m && m.trim()))
        .map((m) => m.trim())
    )
  );
}
