import { NextResponse } from 'next/server';
import { checkDistributedRateLimit, getClientIp } from '@/lib/rateLimiter';
import { resolveServerUserSession } from '@/lib/serverSession';
import {
  extractGeminiTextFromResponse,
  getGeminiCandidateModels,
  parseGeminiJsonPayload,
} from '@/lib/geminiModels';
import { buildGeneratedAIQuestion } from '@/components/quiz-simulator/aiQuestionTemplates';
import { SUPPORTED_BANCAS, type SupportedBanca } from '@/lib/autoCognitivePipeline';
import type { Question } from '@/lib/types';

const ALLOWED_BANCAS: SupportedBanca[] = SUPPORTED_BANCAS;

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const { allowed, resetTime } = await checkDistributedRateLimit({
      key: `gen-question:ip:${ip}`,
      limit: 6,
      windowMs: 60000,
      ip,
    });

    if (!allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'Limite de geração de questões inéditas atingido. Aguarde 1 minuto.',
          retryAfterSeconds: Math.ceil((resetTime - Date.now()) / 1000),
        },
        { status: 429 }
      );
    }

    const session = await resolveServerUserSession(req, '/api/generate-question');
    if (process.env.NODE_ENV === 'production' && !session.isPaid) {
      return NextResponse.json(
        {
          success: false,
          code: 'PAYMENT_REQUIRED',
          error: 'A geração de questões inéditas por IA exige assinatura ativa.',
        },
        { status: 402 }
      );
    }

    let body: Record<string, any> = {};
    try {
      body = await req.json();
    } catch {
      body = {};
    }

    const rawBanca = String(body.banca || 'Cebraspe');
    const banca: SupportedBanca = ALLOWED_BANCAS.includes(rawBanca as SupportedBanca)
      ? (rawBanca as SupportedBanca)
      : 'Cebraspe';
    const subject = String(body.subject || 'Direito Constitucional').slice(0, 100);
    const difficulty = String(body.difficulty || 'Alta Maldade (Nível Auditor / Juiz)').slice(0, 100);

    const fallbackQuestion = buildGeneratedAIQuestion(banca, subject);
    const apiKey =
      process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({
        success: true,
        question: fallbackQuestion,
        source: 'local-template',
      });
    }

    const formatRule =
      banca === 'Cebraspe' || banca === 'Quadrix'
        ? 'Crie exatamente 2 opções: id "opt-c" ("CERTO") e id "opt-e" ("ERRADO"), apenas UMA com isCorrect: true.'
        : 'Crie exatamente 5 opções: ids "opt-a", "opt-b", "opt-c", "opt-d", "opt-e", apenas UMA com isCorrect: true.';

    const systemInstruction = `Você é um elaborador sênior de questões inéditas da banca ${banca} para concursos públicos brasileiros.
Crie UMA questão 100% inédita, rigorosamente alinhada à legislação brasileira vigente e jurisprudência do STF/STJ, no estilo exato da banca ${banca}.
${formatRule}
Responda ESTRITAMENTE em JSON válido com:
{
  "topicName": string,
  "statement": string,
  "codeCitation": string,
  "options": [{ "id": string, "text": string, "isCorrect": boolean, "distractorReason"?: string }],
  "explanation": string,
  "lawArticles": string[],
  "cognitiveAnalysis": { "commonTrap": string, "keyConcept": string, "bancaTendency": string }
}`;

    const userPrompt = `Banca: ${banca}\nDisciplina: ${subject}\nNível de Rigor: ${difficulty}\nGere uma questão inédita com pegadinha clássica dessa banca.`;

    const candidateModels = getGeminiCandidateModels();
    for (const model of candidateModels) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 18000);
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemInstruction }] },
              contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
              generationConfig: {
                temperature: 0.65,
                maxOutputTokens: 2048,
                responseMimeType: 'application/json',
              },
            }),
          }
        );
        clearTimeout(timeoutId);

        if (!res.ok) continue;
        const data = await res.json();
        const rawText = extractGeminiTextFromResponse(data);
        if (!rawText) continue;

        const parsed = parseGeminiJsonPayload<Partial<Question>>(rawText);
        if (
          parsed.statement &&
          Array.isArray(parsed.options) &&
          parsed.options.length >= 2 &&
          parsed.options.some((o) => o.isCorrect)
        ) {
          const generated: Question = {
            id: `ai-gen-${Date.now()}`,
            subjectId: 'sub-ai',
            subjectName: subject,
            topicId: 'top-ai',
            topicName: parsed.topicName || `${subject} — Inédita ${banca}`,
            banca,
            year: 2026,
            institution: `Inédita IA (${model})`,
            statement: parsed.statement,
            codeCitation: parsed.codeCitation || 'Legislação Brasileira & Jurisprudência STF/STJ',
            options: parsed.options,
            explanation: parsed.explanation || fallbackQuestion.explanation,
            lawArticles: Array.isArray(parsed.lawArticles) ? parsed.lawArticles : fallbackQuestion.lawArticles,
            cognitiveAnalysis: parsed.cognitiveAnalysis || fallbackQuestion.cognitiveAnalysis,
          };

          return NextResponse.json({
            success: true,
            question: generated,
            source: model,
          });
        }
      } catch {
        clearTimeout(timeoutId);
      }
    }

    return NextResponse.json({
      success: true,
      question: fallbackQuestion,
      source: 'local-template',
    });
  } catch (error) {
    console.error('Erro na rota /api/generate-question:', error);
    return NextResponse.json(
      { success: false, error: 'Erro interno ao gerar questão inédita.' },
      { status: 500 }
    );
  }
}
