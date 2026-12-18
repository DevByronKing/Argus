-- ==============================================================================
-- ARGUS — MIGRAÇÃO CATÁLOGO VIVO GLOBAL (EDITAIS + RADAR DE CONCURSOS)
-- Execute este arquivo no Supabase SQL Editor (idempotente).
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.global_exam_notices (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  institution TEXT NOT NULL,
  banca TEXT NOT NULL,
  role TEXT NOT NULL,
  career TEXT NOT NULL DEFAULT 'geral',
  salary TEXT,
  vacancies INT DEFAULT 0,
  exam_date DATE,
  days_remaining INT,
  status TEXT NOT NULL DEFAULT 'previsto',
  pdf_file_name TEXT,
  official_notice_url TEXT,
  subjects JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  source TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.concursos_news (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  institution TEXT NOT NULL,
  banca TEXT NOT NULL DEFAULT 'A definir',
  role TEXT NOT NULL DEFAULT 'Diversos',
  salary TEXT DEFAULT 'A definir',
  vacancies TEXT DEFAULT 'A definir',
  education_level TEXT DEFAULT 'Superior',
  status TEXT NOT NULL DEFAULT 'previsto',
  category TEXT NOT NULL DEFAULT 'administrativa',
  registration_period TEXT,
  exam_date TEXT,
  official_notice_url TEXT,
  source_url TEXT,
  source_name TEXT DEFAULT 'Argus Curadoria',
  location TEXT DEFAULT 'Nacional',
  scope TEXT DEFAULT 'Nacional',
  region TEXT DEFAULT 'Nacional',
  state_code TEXT,
  matched_edital_id TEXT REFERENCES public.global_exam_notices(id) ON DELETE SET NULL,
  key_highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  published_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_global_exam_notices_active
  ON public.global_exam_notices (is_active, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_concursos_news_active
  ON public.concursos_news (is_active, status, published_at DESC);

ALTER TABLE public.global_exam_notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.concursos_news ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active global exam notices" ON public.global_exam_notices;
CREATE POLICY "Public read active global exam notices" ON public.global_exam_notices
  FOR SELECT TO anon, authenticated
  USING (is_active = true);

DROP POLICY IF EXISTS "Service role manages global exam notices" ON public.global_exam_notices;
CREATE POLICY "Service role manages global exam notices" ON public.global_exam_notices
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Public read active concursos news" ON public.concursos_news;
CREATE POLICY "Public read active concursos news" ON public.concursos_news
  FOR SELECT TO anon, authenticated
  USING (is_active = true);

DROP POLICY IF EXISTS "Service role manages concursos news" ON public.concursos_news;
CREATE POLICY "Service role manages concursos news" ON public.concursos_news
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- ==============================================================================
-- SEED IDEMPOTENTE DOS 7 EDITAIS GLOBAIS PRINCIPAIS (TODOS TÓPICOS: 'Não Estudado')
-- ==============================================================================

INSERT INTO public.global_exam_notices (
  id, slug, title, institution, banca, role, career, salary, vacancies, exam_date, days_remaining, status, pdf_file_name, subjects, source
) VALUES
(
  'exam-sefaz-sp-2026',
  'sefaz-sp-2026',
  'SEFAZ-SP - Auditor Fiscal de Rendas',
  'Secretaria da Fazenda de São Paulo',
  'FGV',
  'Auditor Fiscal de Rendas Estaduais',
  'fiscal',
  'R$ 31.850,00',
  120,
  '2027-03-21',
  GREATEST(0, (DATE '2027-03-21' - CURRENT_DATE)),
  'publicado',
  'Edital_SEFAZ_SP_2026.pdf',
  '[
    {"id":"sub-trib","name":"Direito Tributário & ICMS/IBS","weight":3,"relevancePercentage":38,"totalTopics":3,"topics":[
      {"id":"top-trib-1","name":"Limitações ao Poder de Tributar e Imunidades","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Arts. 145-156, CF/88"]},
      {"id":"top-trib-2","name":"Suspensão da Exigibilidade do Crédito Tributário (MODIFICA)","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Art. 151 do CTN"]},
      {"id":"top-trib-3","name":"Não Cumulatividade e Reforma Tributária (IBS/CBS)","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["EC 132/2023"]}
    ]},
    {"id":"sub-adm-fisc","name":"Direito Administrativo","weight":2,"relevancePercentage":24,"totalTopics":3,"topics":[
      {"id":"top-af-1","name":"Atos Administrativos: Convalidação vs Anulação","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Art. 55 da Lei 9.784/99"]},
      {"id":"top-af-2","name":"Nova Lei de Licitações e Contratos","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Lei 14.133/21"]},
      {"id":"top-af-3","name":"Improbidade Administrativa (Reforma LIA)","frequencyInBanca":"Média","status":"Não Estudado","articlesOrLaws":["Lei 14.230/21"]}
    ]},
    {"id":"sub-contab","name":"Contabilidade Geral & Avançada","weight":3,"relevancePercentage":24,"totalTopics":2,"topics":[
      {"id":"top-ct-1","name":"Demonstrações Contábeis (BP, DRE, DFC)","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Lei 6.404/76"]},
      {"id":"top-ct-2","name":"Pronunciamentos Técnicos CPCs (Estoques e Imobilizado)","frequencyInBanca":"Alta","status":"Não Estudado"}
    ]},
    {"id":"sub-port-fgv","name":"Língua Portuguesa (FGV)","weight":2,"relevancePercentage":14,"totalTopics":2,"topics":[
      {"id":"top-pf-1","name":"Semântica, Inferência e Reescrita FGV","frequencyInBanca":"Alta","status":"Não Estudado"},
      {"id":"top-pf-2","name":"Crase, Regência e Concordância","frequencyInBanca":"Alta","status":"Não Estudado"}
    ]}
  ]'::jsonb,
  'seed_oficial'
),
(
  'exam-inss-2026',
  'inss-2026',
  'INSS 2026 - Técnico do Seguro Social',
  'Instituto Nacional do Seguro Social',
  'Cebraspe',
  'Técnico do Seguro Social',
  'administrativa',
  'R$ 6.596,52',
  1500,
  '2027-04-18',
  GREATEST(0, (DATE '2027-04-18' - CURRENT_DATE)),
  'publicado',
  'Edital_Abertura_INSS_2026.pdf',
  '[
    {"id":"sub-dir-prev","name":"Seguridade Social (Direito Previdenciário)","weight":3,"relevancePercentage":58,"totalTopics":4,"topics":[
      {"id":"top-prev-1","name":"Princípios e Diretrizes da Seguridade Social","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Arts. 194 e 195 da CF/88"]},
      {"id":"top-prev-2","name":"Segurados Obrigatórios e Facultativos","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Arts. 11 a 14 da Lei 8.213/91"]},
      {"id":"top-prev-3","name":"Manutenção e Perda da Qualidade de Segurado (Período de Graça)","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Art. 15 da Lei 8.213/91"]},
      {"id":"top-prev-4","name":"Benefícios Previdenciários em Espécie","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Lei 8.213/91"]}
    ]},
    {"id":"sub-dir-adm","name":"Direito Administrativo","weight":2,"relevancePercentage":22,"totalTopics":2,"topics":[
      {"id":"top-adm-1","name":"Regime Jurídico dos Servidores (Lei 8.112/90)","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Lei 8.112/90"]},
      {"id":"top-adm-2","name":"Atos Administrativos e Improbidade","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Lei 14.230/21"]}
    ]},
    {"id":"sub-dir-const","name":"Direito Constitucional","weight":2,"relevancePercentage":20,"totalTopics":2,"topics":[
      {"id":"top-const-1","name":"Direitos e Garantias Fundamentais (Art. 5º)","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Art. 5º, CF/88"]},
      {"id":"top-const-2","name":"Administração Pública (Arts. 37 a 41)","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Arts. 37-41, CF/88"]}
    ]}
  ]'::jsonb,
  'seed_oficial'
),
(
  'exam-pf-2026',
  'pf-2026',
  'Polícia Federal - Agente & Escrivão',
  'Departamento de Polícia Federal',
  'Cebraspe',
  'Agente e Escrivão de Polícia Federal',
  'policial',
  'R$ 13.900,54',
  1800,
  '2027-02-21',
  GREATEST(0, (DATE '2027-02-21' - CURRENT_DATE)),
  'confirmado',
  'Edital_PF_2026.pdf',
  '[
    {"id":"sub-pf-penal","name":"Direito Penal & Legislação Especial","weight":3,"relevancePercentage":35,"totalTopics":3,"topics":[
      {"id":"top-pf-pen-1","name":"Crimes Contra a Administração Pública e Tráfico","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Arts. 312-327 CP","Lei 11.343/06"]},
      {"id":"top-pf-pen-2","name":"Crimes Cibernéticos e Sistema Financeiro","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Lei 14.155/21"]},
      {"id":"top-pf-pen-3","name":"Organizações Criminosas e Lavagem de Capitais","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Lei 12.850/13","Lei 9.613/98"]}
    ]},
    {"id":"sub-pf-ti","name":"Informática Aplicada & Segurança","weight":3,"relevancePercentage":35,"totalTopics":2,"topics":[
      {"id":"top-pf-ti-1","name":"Redes, Criptografia e Segurança Cibernética","frequencyInBanca":"Alta","status":"Não Estudado"},
      {"id":"top-pf-ti-2","name":"Banco de Dados (SQL/NoSQL) & Python","frequencyInBanca":"Alta","status":"Não Estudado"}
    ]},
    {"id":"sub-pf-cpp","name":"Direito Processual Penal","weight":2,"relevancePercentage":30,"totalTopics":2,"topics":[
      {"id":"top-pf-cpp-1","name":"Inquérito Policial e Cadeia de Custódia","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Arts. 4º-23 e 158-A CPP"]},
      {"id":"top-pf-cpp-2","name":"Prisões Cautelares e Interceptação Telefônica","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Lei 9.296/96"]}
    ]}
  ]'::jsonb,
  'seed_oficial'
),
(
  'exam-oab-43',
  'oab-43',
  'OAB 43º Exame de Ordem Unificado',
  'Conselho Federal da OAB',
  'FGV',
  'Advogado(a)',
  'juridica',
  'Honorários Livres',
  9999,
  '2027-02-14',
  GREATEST(0, (DATE '2027-02-14' - CURRENT_DATE)),
  'publicado',
  'Edital_OAB_43.pdf',
  '[
    {"id":"sub-oab-etica","name":"Ética Profissional e Estatuto da OAB","weight":3,"relevancePercentage":40,"totalTopics":3,"topics":[
      {"id":"top-etica-1","name":"Incompatibilidades e Impedimentos","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Arts. 27-30 EOAB"]},
      {"id":"top-etica-2","name":"Sociedade de Advogados e Honorários","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Arts. 15-22 EOAB"]},
      {"id":"top-etica-3","name":"Infrações e Sanções Disciplinares","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Arts. 34-43 EOAB"]}
    ]},
    {"id":"sub-oab-const","name":"Direito Constitucional","weight":2,"relevancePercentage":30,"totalTopics":2,"topics":[
      {"id":"top-oab-const-1","name":"Controle de Constitucionalidade (ADI, ADC, ADPF)","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Arts. 102-103 CF/88"]},
      {"id":"top-oab-const-2","name":"Remédios Constitucionais (MS, HC, HD)","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Art. 5º, LXVIII-LXXIII CF/88"]}
    ]},
    {"id":"sub-oab-adm","name":"Direito Administrativo","weight":2,"relevancePercentage":30,"totalTopics":2,"topics":[
      {"id":"top-oab-adm-1","name":"Licitações e Contratos (Lei 14.133/21)","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Lei 14.133/21"]},
      {"id":"top-oab-adm-2","name":"Poderes e Atos Administrativos","frequencyInBanca":"Alta","status":"Não Estudado"}
    ]}
  ]'::jsonb,
  'seed_oficial'
),
(
  'exam-tjsp-2026',
  'tjsp-2026',
  'TJ-SP - Escrevente Técnico Judiciário',
  'Tribunal de Justiça de São Paulo',
  'Vunesp',
  'Escrevente Técnico Judiciário',
  'tribunais',
  'R$ 6.345,94',
  572,
  '2027-03-07',
  GREATEST(0, (DATE '2027-03-07' - CURRENT_DATE)),
  'previsto',
  'Edital_TJSP_Escrevente.pdf',
  '[
    {"id":"sub-tjsp-cpc","name":"Direito Processual Civil","weight":3,"relevancePercentage":30,"totalTopics":3,"topics":[
      {"id":"top-tjsp-cpc-1","name":"Prazos Processuais em Dias Úteis e Auxiliares da Justiça","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Arts. 149-155 e 219 CPC"]},
      {"id":"top-tjsp-cpc-2","name":"Tutela de Urgência e Evidência","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Arts. 300 e 311 CPC"]},
      {"id":"top-tjsp-cpc-3","name":"Recursos e Juizados Especiais","frequencyInBanca":"Média","status":"Não Estudado","articlesOrLaws":["Lei 9.099/95"]}
    ]},
    {"id":"sub-tjsp-normas","name":"Normas da Corregedoria Geral da Justiça","weight":3,"relevancePercentage":25,"totalTopics":2,"topics":[
      {"id":"top-tjsp-cgj-1","name":"Deveres, Proibições e Atos dos Ofícios de Justiça","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["NSCGJ / TJ-SP"]},
      {"id":"top-tjsp-cgj-2","name":"Processo Eletrônico, Cargas e Certidões","frequencyInBanca":"Alta","status":"Não Estudado"}
    ]},
    {"id":"sub-tjsp-port","name":"Língua Portuguesa (Vunesp)","weight":3,"relevancePercentage":25,"totalTopics":2,"topics":[
      {"id":"top-tjsp-port-1","name":"Concordância, Regência Verbal/Nominal e Crase","frequencyInBanca":"Alta","status":"Não Estudado"},
      {"id":"top-tjsp-port-2","name":"Interpretação de Texto e Reescrita","frequencyInBanca":"Alta","status":"Não Estudado"}
    ]}
  ]'::jsonb,
  'seed_oficial'
),
(
  'exam-trt-2026',
  'trt-2026',
  'TRT - Analista e Técnico Judiciário (Tribunais do Trabalho)',
  'Tribunais Regionais do Trabalho e Federais',
  'FCC',
  'Analista e Técnico Judiciário',
  'tribunais',
  'R$ 13.994,78',
  320,
  '2027-03-14',
  GREATEST(0, (DATE '2027-03-14' - CURRENT_DATE)),
  'previsto',
  'Edital_TRT_FCC.pdf',
  '[
    {"id":"sub-trt-trab","name":"Direito do Trabalho & CLT","weight":3,"relevancePercentage":35,"totalTopics":3,"topics":[
      {"id":"top-trt-1","name":"Teletrabalho, Jornada e Controle de Ponto","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Art. 62, III CLT","Lei 14.442/22"]},
      {"id":"top-trt-2","name":"Estabilidade da Gestante e Contrato por Prazo Determinado","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Súmula 244 TST","Tema 497/STF"]},
      {"id":"top-trt-3","name":"Equiparação Salarial e Rescisão Contratual","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Art. 461 e 477 CLT"]}
    ]},
    {"id":"sub-trt-ptrab","name":"Direito Processual do Trabalho","weight":3,"relevancePercentage":30,"totalTopics":2,"topics":[
      {"id":"top-trt-p1","name":"Competência da Justiça do Trabalho e Audiência","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Art. 114 CF/88"]},
      {"id":"top-trt-p2","name":"Recursos Trabalhistas (RO, RR e Prazos)","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Arts. 893-899 CLT"]}
    ]},
    {"id":"sub-trt-const","name":"Direito Constitucional & Administrativo","weight":2,"relevancePercentage":35,"totalTopics":2,"topics":[
      {"id":"top-trt-c1","name":"Direitos Sociais e Poder Judiciário na CF/88","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Arts. 7º e 92-116 CF/88"]},
      {"id":"top-trt-c2","name":"Servidores Públicos (Lei 8.112/90) e Licitações","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Lei 8.112/90","Lei 14.133/21"]}
    ]}
  ]'::jsonb,
  'seed_oficial'
),
(
  'exam-caixa-2026',
  'caixa-2026',
  'Caixa & Banco do Brasil - Carreira Bancária',
  'Caixa Econômica Federal / Banco do Brasil',
  'Cesgranrio',
  'Técnico Bancário / Escriturário',
  'administrativa',
  'R$ 5.436,00 + Benefícios',
  4000,
  '2027-02-28',
  GREATEST(0, (DATE '2027-02-28' - CURRENT_DATE)),
  'previsto',
  'Edital_Bancario_Cesgranrio.pdf',
  '[
    {"id":"sub-cx-banc","name":"Conhecimentos Bancários & SFN","weight":3,"relevancePercentage":45,"totalTopics":3,"topics":[
      {"id":"top-cx-1","name":"Sistema Financeiro Nacional: CMN, BACEN e CVM","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Lei 4.595/64"]},
      {"id":"top-cx-2","name":"Pix Automático, Open Finance e Produtos FGC","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Resolução BCB 352/23"]},
      {"id":"top-cx-3","name":"Prevenção à Lavagem de Dinheiro e LGPD","frequencyInBanca":"Alta","status":"Não Estudado","articlesOrLaws":["Lei 9.613/98","Lei 13.709/18"]}
    ]},
    {"id":"sub-cx-vend","name":"Atendimento, Vendas & Matemática Financeira","weight":2,"relevancePercentage":30,"totalTopics":2,"topics":[
      {"id":"top-cx-4","name":"Juros Compostos, Taxas Equivalentes e CDC Bancário","frequencyInBanca":"Alta","status":"Não Estudado"},
      {"id":"top-cx-5","name":"Ética, Ouvidoria e Negociação Digital","frequencyInBanca":"Média","status":"Não Estudado"}
    ]},
    {"id":"sub-cx-port","name":"Língua Portuguesa & Tecnologia","weight":2,"relevancePercentage":25,"totalTopics":2,"topics":[
      {"id":"top-cx-6","name":"Interpretação Textual Cesgranrio","frequencyInBanca":"Alta","status":"Não Estudado"},
      {"id":"top-cx-7","name":"Segurança Digital, Phishing e Nuvem","frequencyInBanca":"Alta","status":"Não Estudado"}
    ]}
  ]'::jsonb,
  'seed_oficial'
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  institution = EXCLUDED.institution,
  banca = EXCLUDED.banca,
  role = EXCLUDED.role,
  career = EXCLUDED.career,
  salary = EXCLUDED.salary,
  vacancies = EXCLUDED.vacancies,
  exam_date = EXCLUDED.exam_date,
  days_remaining = EXCLUDED.days_remaining,
  status = EXCLUDED.status,
  subjects = EXCLUDED.subjects,
  is_active = true,
  updated_at = timezone('utc'::text, now());

-- ==============================================================================
-- SEED INICIAL DO RADAR / NOTÍCIAS (CURADORIA ARGUS)
-- ==============================================================================

INSERT INTO public.concursos_news (
  id, title, institution, banca, role, salary, vacancies, education_level, status, category, registration_period, exam_date, official_notice_url, location, scope, region, state_code, matched_edital_id, key_highlights, source_name
) VALUES
(
  'inss-tecnico-2026',
  'INSS - Técnico do Seguro Social',
  'Instituto Nacional do Seguro Social',
  'Cebraspe',
  'Técnico do Seguro Social',
  'R$ 6.596,52',
  '1.000 + 2.000 CR',
  'Superior',
  'publicado',
  'administrativa',
  '10/01 a 15/02/2027',
  '18/04/2027',
  'https://cebraspe.org.br',
  'Nacional',
  'Nacional',
  'Nacional',
  NULL,
  'exam-inss-2026',
  '["Direito Previdenciário representa 60% do total de pontos da prova","Banca Cebraspe: modelo Certo ou Errado (uma errada anula uma certa)","Lotação prioritária em agências com déficit de atendimento no país"]'::jsonb,
  'Argus Curadoria'
),
(
  'tjsp-escrevente-2026',
  'TJ-SP - Escrevente Técnico Judiciário',
  'Tribunal de Justiça de São Paulo',
  'Vunesp',
  'Escrevente Técnico Judiciário',
  'R$ 7.260,00 + Auxílios',
  '572 Vagas',
  'Médio',
  'publicado',
  'tribunais',
  '05/01 a 12/02/2027',
  '07/03/2027',
  'https://vunesp.com.br',
  'São Paulo - SP',
  'Estadual',
  'Sudeste',
  'SP',
  'exam-tjsp-2026',
  '["Maior tribunal do mundo com nomeações históricas acima das vagas","Português e Normas da Corregedoria decidem a nota de corte (85%+)","2ª Fase: Prova prática de formatação e digitação eliminatória"]'::jsonb,
  'Argus Curadoria'
),
(
  'sefaz-sp-auditor-2026',
  'SEFAZ-SP - Auditor Fiscal Tributário (AFRE)',
  'Secretaria da Fazenda de São Paulo',
  'FGV',
  'Auditor Fiscal de Rendas Estaduais',
  'R$ 31.850,00',
  '120 Vagas',
  'Superior',
  'publicado',
  'fiscal',
  '15/01 a 20/02/2027',
  '21/03/2027',
  'https://conhecimento.fgv.br',
  'São Paulo - SP',
  'Estadual',
  'Sudeste',
  'SP',
  'exam-sefaz-sp-2026',
  '["Contabilidade Avançada, TI e Direito Tributário somam 70% da prova","Estilo FGV: enunciados densos e situações-problema complexas","Um dos maiores salários iniciais do funcionalismo público estadual"]'::jsonb,
  'Argus Curadoria'
),
(
  'pf-agente-2026',
  'Polícia Federal - Agente & Escrivão',
  'Departamento de Polícia Federal',
  'Cebraspe',
  'Agente e Escrivão de Polícia Federal',
  'R$ 13.900,54',
  '1.800 Vagas',
  'Superior',
  'confirmado',
  'policial',
  '02/01 a 28/01/2027',
  '21/02/2027',
  'https://cebraspe.org.br',
  'Nacional',
  'Nacional',
  'Nacional',
  NULL,
  'exam-pf-2026',
  '["Informática e Segurança Cibernética têm peso decisivo no edital PF","Penal, CPP e Contabilidade cobrados no padrão Cebraspe (1 errada anula 1)"]'::jsonb,
  'Argus Curadoria'
),
(
  'trt-fcc-2026',
  'TRT - Analista e Técnico Judiciário (Ondas Regionais)',
  'Tribunais Regionais do Trabalho',
  'FCC',
  'Analista e Técnico Judiciário',
  'R$ 13.994,78',
  '320 Vagas + CR',
  'Superior',
  'previsto',
  'tribunais',
  'Editais contínuos 2027',
  '14/03/2027',
  'https://concursosfcc.com.br',
  'Nacional / Regionais',
  'Nacional',
  'Nacional',
  NULL,
  'exam-trt-2026',
  '["FCC cobra literalidade da CLT, Súmulas do TST e Processo do Trabalho","Base unificada permite aproveitar estudos entre TRT-2, TRT-4 e TRT-15"]'::jsonb,
  'Argus Curadoria'
),
(
  'oab-43-unificado',
  'OAB 43º Exame de Ordem Unificado',
  'Conselho Federal da OAB',
  'FGV',
  'Advogado(a)',
  'Honorários Livres',
  'Habilitação Nacional',
  'Superior',
  'publicado',
  'juridica',
  'Inscrições abertas até 15/01/2027',
  '14/02/2027',
  'https://oab.fgv.br',
  'Nacional',
  'Nacional',
  'Nacional',
  NULL,
  'exam-oab-43',
  '["Ética Profissional, Constitucional e Administrativo lideram a 1ª Fase","40 acertos mínimos de 80 questões no padrão FGV"]'::jsonb,
  'Argus Curadoria'
),
(
  'caixa-bb-2026',
  'Caixa & Banco do Brasil - Carreira Bancária',
  'Caixa Econômica Federal / Banco do Brasil',
  'Cesgranrio',
  'Técnico Bancário / Escriturário',
  'R$ 5.436,00 + Benefícios',
  '4.000 Vagas',
  'Médio',
  'previsto',
  'administrativa',
  'Previsto 2026/2027',
  '28/02/2027',
  'https://www.cesgranrio.org.br',
  'Nacional',
  'Nacional',
  'Nacional',
  NULL,
  'exam-caixa-2026',
  '["Conhecimentos Bancários (SFN, Pix, Open Finance) definem a aprovação","Matemática Financeira e Vendas com forte incidência Cesgranrio"]'::jsonb,
  'Argus Curadoria'
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  institution = EXCLUDED.institution,
  banca = EXCLUDED.banca,
  role = EXCLUDED.role,
  salary = EXCLUDED.salary,
  vacancies = EXCLUDED.vacancies,
  registration_period = EXCLUDED.registration_period,
  exam_date = EXCLUDED.exam_date,
  status = EXCLUDED.status,
  category = EXCLUDED.category,
  matched_edital_id = EXCLUDED.matched_edital_id,
  key_highlights = EXCLUDED.key_highlights,
  is_active = true,
  updated_at = timezone('utc'::text, now());
