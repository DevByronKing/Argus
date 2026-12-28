import { NextResponse } from 'next/server';
import { ExamNotice, ExamSubject } from '@/lib/types';
import { checkRateLimit, getClientIp } from '@/lib/rateLimiter';
import { scanUploadedFile } from '@/lib/malwareScanner';
import { resolveServerUserSession } from '@/lib/serverSession';
import {
  getGeminiCandidateModels,
  extractGeminiTextFromResponse,
  parseGeminiJsonPayload,
} from '@/lib/geminiModels';
import { getSupabaseServiceRole, isSupabaseConfigured } from '@/lib/supabase';
import {
  mapGlobalNoticeRowToExamNotice,
  type GlobalExamNoticeRow,
} from '@/lib/liveCatalog';
import { INITIAL_EXAMS } from '@/lib/examsCatalog';

function filterFallbackEditais(
  career: string,
  banca: string,
  status: string,
  q: string
): ExamNotice[] {
  return INITIAL_EXAMS.filter((exam) => {
    if (banca && banca !== 'todas' && exam.banca.toLowerCase() !== banca) {
      return false;
    }
    if (status && status !== 'todos' && (exam.status || '').toLowerCase() !== status) {
      return false;
    }
    if (q) {
      const hay = `${exam.title} ${exam.institution} ${exam.banca} ${exam.role}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (career && career !== 'todos') {
      const hay = `${exam.title} ${exam.role}`.toLowerCase();
      if (career === 'policial' && !/polic|pf|prf|penal/.test(hay)) return false;
      if (career === 'fiscal' && !/sefaz|receita|fiscal|auditor/.test(hay)) return false;
      if (career === 'tribunais' && !/tj|trt|trf|tse|escrevente|judici/.test(hay)) return false;
      if (career === 'juridica' && !/oab|advog|juiz|promotor|defensor/.test(hay)) return false;
    }
    return true;
  });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const career = searchParams.get('career')?.trim().toLowerCase() || '';
  const banca = searchParams.get('banca')?.trim().toLowerCase() || '';
  const status = searchParams.get('status')?.trim().toLowerCase() || '';
  const q = searchParams.get('q')?.trim().toLowerCase() || '';

  if (!isSupabaseConfigured()) {
    const fallbackList = filterFallbackEditais(career, banca, status, q);
    return NextResponse.json({
      success: true,
      source: 'fallback',
      count: fallbackList.length,
      editais: fallbackList,
    });
  }

  const supabase = getSupabaseServiceRole();
  if (!supabase) {
    const fallbackList = filterFallbackEditais(career, banca, status, q);
    return NextResponse.json({
      success: true,
      source: 'fallback',
      count: fallbackList.length,
      editais: fallbackList,
    });
  }

  try {
    const { data, error } = await supabase
      .from('global_exam_notices')
      .select('*')
      .eq('is_active', true)
      .order('updated_at', { ascending: false })
      .limit(100);

    if (error || !Array.isArray(data)) {
      return NextResponse.json({
        success: true,
        source: 'fallback',
        editais: [] as ExamNotice[],
      });
    }

    const filteredRows = (data as GlobalExamNoticeRow[]).filter((row) => {
      if (career && career !== 'todos' && (row.career || '').toLowerCase() !== career) {
        return false;
      }
      if (banca && banca !== 'todas' && (row.banca || '').toLowerCase() !== banca) {
        return false;
      }
      if (status && status !== 'todos' && (row.status || '').toLowerCase() !== status) {
        return false;
      }
      if (q) {
        const hay = `${row.title} ${row.institution} ${row.banca} ${row.role}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return NextResponse.json({
      success: true,
      source: filteredRows.length > 0 ? 'supabase' : 'fallback',
      count: filteredRows.length,
      editais: filteredRows.map(mapGlobalNoticeRowToExamNotice),
    });
  } catch (err) {
    console.warn('[GET /api/edital] Fallback devido a erro:', err);
    return NextResponse.json({
      success: true,
      source: 'fallback',
      editais: [] as ExamNotice[],
    });
  }
}

const generateBackendSyllabus = (title: string, role: string, banca: string, rawText: string = ''): ExamSubject[] => {
  const combined = `${title} ${role} ${rawText}`.toLowerCase();

  if (
    combined.includes('polic') ||
    combined.includes('prf') ||
    combined.includes('pf') ||
    combined.includes('seguranc') ||
    combined.includes('penal') ||
    combined.includes('agente') ||
    combined.includes('escriv') ||
    combined.includes('delegad')
  ) {
    return [
      {
        id: `sub-${Date.now()}-1`,
        name: 'Direito Penal & Legislação Especial Extravagante',
        weight: 3,
        relevancePercentage: 40,
        totalTopics: 4,
        topics: [
          { id: 't-pol-1', name: 'Crimes Contra o Patrimônio e a Administração Pública', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Arts. 155-180, 312-327 do CP'] },
          { id: 't-pol-2', name: 'Lei de Drogas (Lei 11.343/06) & Tráfico Privilegiado', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Lei 11.343/06'] },
          { id: 't-pol-3', name: 'Estatuto do Desarmamento & Posse/Porte de Arma', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Lei 10.826/03'] },
          { id: 't-pol-4', name: 'Abuso de Autoridade & Pacote Anticrime', frequencyInBanca: 'Média', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Lei 13.869/19', 'Lei 13.964/19'] }
        ]
      },
      {
        id: `sub-${Date.now()}-2`,
        name: 'Direito Processual Penal & Perícia',
        weight: 3,
        relevancePercentage: 30,
        totalTopics: 3,
        topics: [
          { id: 't-pol-5', name: 'Inquérito Policial (Características e Sigilo)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Arts. 4º a 23 do CPP'] },
          { id: 't-pol-6', name: 'Prisão em Flagrante, Preventiva e Liberdade Provisória', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Arts. 310-313 do CPP'] },
          { id: 't-pol-7', name: 'Cadeia de Custódia e Teoria Geral das Provas', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Art. 158-A do CPP'] }
        ]
      },
      {
        id: `sub-${Date.now()}-3`,
        name: combined.includes('prf') ? 'Legislação de Trânsito (CTB)' : 'Informática Aplicada & Segurança Cibernética',
        weight: 2,
        relevancePercentage: 18,
        totalTopics: 2,
        topics: [
          { id: 't-pol-8', name: combined.includes('prf') ? 'Normas Gerais de Circulação e Conduta no CTB' : 'Redes de Comunicação, Ransomware e Criptografia', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: combined.includes('prf') ? ['Arts. 26 a 67 do CTB'] : undefined },
          { id: 't-pol-9', name: combined.includes('prf') ? 'Crimes de Trânsito e Embriaguez ao Volante' : 'Bancos de Dados, SQL e Python Básico', frequencyInBanca: 'Média', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: combined.includes('prf') ? ['Art. 306 do CTB'] : undefined }
        ]
      },
      {
        id: `sub-${Date.now()}-4`,
        name: 'Língua Portuguesa & Redação Oficial',
        weight: 1,
        relevancePercentage: 12,
        totalTopics: 2,
        topics: [
          { id: 't-pol-10', name: `Interpretação e Inferência Textual (Padrão ${banca})`, frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' },
          { id: 't-pol-11', name: 'Sintaxe de Concordância, Regência e Crase', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
        ]
      }
    ];
  }

  if (
    combined.includes('fiscal') ||
    combined.includes('receita') ||
    combined.includes('tribut') ||
    combined.includes('sefaz') ||
    combined.includes('iss') ||
    combined.includes('auditor')
  ) {
    return [
      {
        id: `sub-${Date.now()}-1`,
        name: 'Direito Tributário & Sistema Constitucional Tributário',
        weight: 3,
        relevancePercentage: 35,
        totalTopics: 3,
        topics: [
          { id: 't-fisc-1', name: 'Competência Tributária e Limitações ao Poder de Tributar', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Arts. 145-156 da CF/88'] },
          { id: 't-fisc-2', name: 'Obrigação Tributária e Crédito Tributário (Lançamento e Suspensão)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Arts. 113-155 do CTN'] },
          { id: 't-fisc-3', name: 'Impostos Federais, Estaduais e Municipais', frequencyInBanca: 'Média', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['CTN & CF/88'] }
        ]
      },
      {
        id: `sub-${Date.now()}-2`,
        name: 'Contabilidade Geral & Avançada',
        weight: 3,
        relevancePercentage: 30,
        totalTopics: 3,
        topics: [
          { id: 't-fisc-4', name: 'Demonstrações Contábeis (Balanço, DRE e DFC)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Lei 6.404/76 e CPCs'] },
          { id: 't-fisc-5', name: 'Pronunciamentos Técnicos CPC (Estoques, Imobilizado, Arrendamentos)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' },
          { id: 't-fisc-6', name: 'Escrituração Contábil e Ajustes de Encerramento', frequencyInBanca: 'Média', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: `sub-${Date.now()}-3`,
        name: 'Auditoria Governamental & Fiscal',
        weight: 2,
        relevancePercentage: 20,
        totalTopics: 2,
        topics: [
          { id: 't-fisc-7', name: 'Normas de Auditoria e Amostragem Probabilística', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['NBC TA'] },
          { id: 't-fisc-8', name: 'Fraude vs Erro e Papéis de Trabalho', frequencyInBanca: 'Média', accuracyRate: 0, status: 'Não Estudado' }
        ]
      },
      {
        id: `sub-${Date.now()}-4`,
        name: 'Legislação Tributária Extravagante',
        weight: 2,
        relevancePercentage: 15,
        totalTopics: 2,
        topics: [
          { id: 't-fisc-9', name: 'Crimes Contra a Ordem Tributária (Lei 8.137/90)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Lei 8.137/90'] },
          { id: 't-fisc-10', name: 'Simples Nacional (LC 123/06)', frequencyInBanca: 'Média', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['LC 123/06'] }
        ]
      }
    ];
  }

  // Padrão Geral / Tribunais / Administrativo
  return [
    {
      id: `sub-${Date.now()}-1`,
      name: 'Direito Constitucional & Teoria da Constituição',
      weight: 3,
      relevancePercentage: 35,
      totalTopics: 3,
      topics: [
        { id: 't-gen-1', name: 'Direitos e Garantias Fundamentais (Art. 5º da CF)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Art. 5º, CF/88'] },
        { id: 't-gen-2', name: 'Organização Político-Administrativa e Repartição de Competências', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Arts. 18-36, CF/88'] },
        { id: 't-gen-3', name: 'Controle de Constitucionalidade (Concentrado e Difuso)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Art. 102 e 103, CF/88'] }
      ]
    },
    {
      id: `sub-${Date.now()}-2`,
      name: 'Direito Administrativo & Servidores Públicos',
      weight: 3,
      relevancePercentage: 30,
      totalTopics: 3,
      topics: [
        { id: 't-gen-4', name: 'Regime Jurídico dos Servidores Públicos (Lei 8.112/90)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Lei 8.112/90'] },
        { id: 't-gen-5', name: 'Nova Lei de Licitações e Contratos Administrativos', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Lei 14.133/21'] },
        { id: 't-gen-6', name: 'Atos Administrativos (Requisitos, Atributos e Extinção)', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado', articlesOrLaws: ['Doutrina Administrativa'] }
      ]
    },
    {
      id: `sub-${Date.now()}-3`,
      name: 'Língua Portuguesa & Interpretação Textual',
      weight: 2,
      relevancePercentage: 20,
      totalTopics: 2,
      topics: [
        { id: 't-gen-7', name: `Compreensão, Interpretação e Tipologia Textual (${banca})`, frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' },
        { id: 't-gen-8', name: 'Sintaxe do Período, Regência, Concordância e Crase', frequencyInBanca: 'Alta', accuracyRate: 0, status: 'Não Estudado' }
      ]
    },
    {
      id: `sub-${Date.now()}-4`,
      name: 'Raciocínio Lógico & Noções de Tecnologia',
      weight: 1,
      relevancePercentage: 15,
      totalTopics: 2,
      topics: [
        { id: 't-gen-9', name: 'Estruturas Lógicas, Tautologia e Diagramas de Venn', frequencyInBanca: 'Média', accuracyRate: 0, status: 'Não Estudado' },
        { id: 't-gen-10', name: 'Segurança da Informação, LGPD e Ferramentas Digitais', frequencyInBanca: 'Média', accuracyRate: 0, status: 'Não Estudado' }
      ]
    }
  ];
};

export async function POST(req: Request) {
  try {
    // 0. Proteção contra esgotamento de tokens Gemini (máx 5 editais processados por minuto por IP)
    const ip = getClientIp(req);
    const { allowed, resetTime } = checkRateLimit(`edital_${ip}`, 5, 60000);
    if (!allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'Muitos processamentos de edital consecutivos. Aguarde 1 minuto para enviar novo arquivo.',
          retryAfterSeconds: Math.ceil((resetTime - Date.now()) / 1000),
        },
        { status: 429 }
      );
    }

    const session = await resolveServerUserSession(req, '/api/edital');
    if (process.env.NODE_ENV === 'production' && !session.isPaid) {
      return NextResponse.json(
        { success: false, code: 'PAYMENT_REQUIRED', error: 'Envio de editais exige assinatura ativa.' },
        { status: 402 }
      );
    }

    const body = await req.json();
    const { 
      examTitle = 'Edital Analisado por IA',
      role = 'Analista / Técnico',
      banca = 'Cebraspe',
      salary = 'R$ 8.520,00',
      vacancies = 180,
      editalText = '',
      pdfBase64 = '',
      pdfFileName = 'Edital_Processado_Backend.pdf'
    } = body;

    let cleanPdfBase64 = '';
    if (typeof pdfBase64 === 'string' && pdfBase64.trim().length > 0) {
      if (pdfBase64.length > 6_000_000) {
        return NextResponse.json(
          { success: false, code: 'FILE_TOO_LARGE', error: 'O PDF excede o limite máximo permitido (4,5 MB).' },
          { status: 413 }
        );
      }

      const safeFileName = String(pdfFileName || 'Edital_Upload.pdf').slice(0, 160);
      if (!safeFileName.toLowerCase().endsWith('.pdf')) {
        return NextResponse.json(
          { success: false, code: 'INVALID_UPLOAD_FILE', error: 'Apenas arquivos .pdf são aceitos.' },
          { status: 400 }
        );
      }

      cleanPdfBase64 = pdfBase64.replace(/^data:application\/pdf;base64,/, '').trim();
      const pdfBytes = Buffer.from(cleanPdfBase64, 'base64');
      const scanResult = scanUploadedFile({
        fileName: safeFileName,
        claimedMimeType: 'application/pdf',
        fileBuffer: pdfBytes,
        maxSizeBytes: Math.floor(4.5 * 1024 * 1024),
      });
      if (!scanResult.isClean) {
        return NextResponse.json(
          {
            success: false,
            code: 'INVALID_UPLOAD_FILE',
            error: 'Arquivo rejeitado na inspeção de segurança. Envie um PDF íntegro.',
          },
          { status: 400 }
        );
      }
    }

    let subjects: ExamSubject[] = [];
    const apiKey = process.env.GEMINI_API_KEY;
    let usedGeminiModel: string | null = null;

    if (apiKey && (editalText.trim().length > 100 || cleanPdfBase64.length > 200)) {
      const prompt = `
Você é o Analisador de Editais do Argus.
Extraia e estruture o conteúdo programático (edital verticalizado) a partir ${
        cleanPdfBase64
          ? 'do documento PDF anexado e do contexto abaixo'
          : 'do texto do edital'
      }:
Título: "${examTitle}" | Cargo: "${role}" | Banca: "${banca}"

${
  editalText.trim()
    ? `TRECHO DO EDITAL:\n"""\n${editalText.slice(0, 10000)}\n"""`
    : 'Leia integralmente os conteúdos programáticos de disciplinas e tópicos no PDF anexado.'
}

Retorne ESTRITAMENTE um array JSON de disciplinas no seguinte formato (todos os tópicos começam com "status": "Não Estudado" e "accuracyRate": 0):
[
  {
    "id": "sub-1",
    "name": "Nome da Disciplina",
    "weight": 3,
    "relevancePercentage": 35,
    "totalTopics": 3,
    "topics": [
      {
        "id": "t-1",
        "name": "Nome do Tópico",
        "frequencyInBanca": "Alta" | "Média" | "Baixa",
        "accuracyRate": 0,
        "status": "Não Estudado",
        "articlesOrLaws": ["Artigos ou diplomas legais"]
      }
    ]
  }
]
`;
      const candidateModels = getGeminiCandidateModels();

      for (const model of candidateModels) {
        const controller = new AbortController();
        const timeoutId = setTimeout(
          () => controller.abort(),
          cleanPdfBase64 ? 25000 : 12000
        );
        try {
          const parts: any[] = [{ text: prompt }];
          if (cleanPdfBase64) {
            parts.push({
              inlineData: {
                mimeType: 'application/pdf',
                data: cleanPdfBase64,
              },
            });
          }

          const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              signal: controller.signal,
              body: JSON.stringify({
                contents: [{ parts }],
                generationConfig: {
                  temperature: 0.1,
                  maxOutputTokens: 4096,
                  responseMimeType: 'application/json',
                },
              }),
            }
          );

          clearTimeout(timeoutId);

          if (!response.ok) {
            console.warn(`Gemini edital model ${model} returned ${response.status}`);
            continue;
          }

          const data = await response.json();
          const rawText = extractGeminiTextFromResponse(data);
          if (!rawText) continue;

          const parsed = parseGeminiJsonPayload(rawText);
          if (Array.isArray(parsed) && parsed.length > 0) {
            subjects = parsed;
            usedGeminiModel = model;
            break;
          }
        } catch (geminiErr) {
          clearTimeout(timeoutId);
          console.warn(`Fallback modelo edital (${model}):`, geminiErr);
        }
      }
    }

    // Se a IA não gerou ou não havia texto longo, usa o gerador heurístico especializado
    if (!subjects || subjects.length === 0) {
      subjects = generateBackendSyllabus(examTitle, role, banca, editalText);
    }

    const parsedNotice: ExamNotice = {
      id: `notice-${Date.now()}`,
      title: examTitle,
      institution: examTitle.split(' - ')[0] || 'Órgão de Alta Relevância',
      banca: banca as any,
      role,
      salary,
      vacancies: Number(vacancies) || 150,
      examDate: body.examDate || new Date(Date.now() + 95 * 86400000).toISOString().split('T')[0],
      daysRemaining: body.examDate ? Math.max(1, Math.ceil((new Date(body.examDate).getTime() - Date.now()) / 86400000)) : 95,
      pdfFileName,
      uploadedAt: new Date().toISOString().split('T')[0],
      subjects
    };

    return NextResponse.json({ 
      success: true, 
      data: parsedNotice,
      processedOnServer: true,
      source: usedGeminiModel || 'heuristica_banca',
      message: 'Edital verticalizado com sucesso no backend!'
    });
  } catch (error: any) {
    console.error('Erro no processamento de edital no backend:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
