# Kit Prático de Produção: Carrosséis (4:5) & Reels de Alta Conversão — Argus (`@argus_edu`)

## 1. Como Usar o Estúdio Visual Interativo (`/carrosseis`)

Construímos dentro do próprio sistema uma central visual pronta para você produzir posts sem depender de designer:

1. Inicie o servidor local (`npm run dev`) e abra **`http://localhost:3000/carrosseis`** (ou acesse `https://argus-edu.vercel.app/carrosseis` após o deploy — a rota já está protegida com `noindex` para uso interno).
2. **Aba Carrosséis (4 Carrosséis Completos • 28 Slides Prontos em 4:5):**
   - Escolha entre **FGV**, **Cebraspe**, **Tribunais (Vunesp/FCC)** e **OAB 1ª Fase**.
   - Clique em qualquer título, texto ou caixa verde do card para **editar o texto ao vivo** na tela.
   - Alterne entre **Fundo Escuro Editorial (`#090D16`)** e **Papel Frio (`#F8FAFC`)**.
   - Clique em **"Modo Captura"** e salve/capture cada slide na proporção oficial do Instagram (`4:5` — `1080×1350px`).
   - Clique em **"Copiar"** para copiar a legenda pronta com CTA e hashtags.
3. **Aba Reels (4 Roteiros Completos + Teleprompter):**
   - Veja segundo a segundo: **0–3s (Gancho)**, **3–20s (O que gravar na tela do Argus)**, **20–28s (Virada/Regra da Lei)** e **28–35s (CTA)**.
   - Clique em **"Copiar Fala para Teleprompter"** e cole no teleprompter gratuito do **CapCut** ou **Instagram Edits**.

---

## 2. Regra de Ouro para Concurseiros no Instagram e TikTok

- **O que NÃO funciona:** vídeo institucional dizendo *"Conheça nossa plataforma com Inteligência Artificial"*. O aluno passa o dedo em 0,8 segundo.
- **O que FUNCIONA e gera cliques reais:** começar no segundo `0` com **1 questão polêmica da banca dele aberta na tela** (*"79% dos candidatos da PF erram esse item do Cebraspe"*), resolver usando **Grifar + Tesoura de Riscar** no Argus, mostrar a revisão agendada sozinha e finalizar com uma única chamada simples:
  - **Link único da Bio:** `https://argus-edu.vercel.app/?desafio=1` *(abre o desafio gratuito sem bloqueio de tela nem conflito de modais)*.
  - **Automação de Comentários (ManyChat ou resposta manual):** peça para comentarem **`FGV`**, **`CEBRASPE`**, **`TJ`** ou **`OAB`** e envie o link direto na DM.

---

## 3. Calendário Semanal Enxuto (45 min/dia)

| Dia | Formato | Tema | Chamada (CTA) |
| :--- | :--- | :--- | :--- |
| **Segunda** | **Carrossel 4:5** | *5 Pegadinhas da FGV que Reprovam Quem Estudou 1 Ano* | Comente **FGV** / Link na bio |
| **Terça** | **Reel (30s)** | *O Chute em Casa que Te Reprova no Domingo* (gravando o Simulador) | Teste 7 questões grátis na bio |
| **Quarta** | **Carrossel 4:5** | *Cebraspe: 4 Trocas de Palavras que Anulam Seu Ponto Líquido* | Comente **CEBRASPE** / Link na bio |
| **Quinta** | **Reel (32s)** | *79% dos Candidatos da PF/PRF Caem Nessa (Contrabando vs. Descaminho)* | Link grátis na bio |
| **Sexta** | **Carrossel 4:5** | *TJ-SP e TRTs (Vunesp & FCC): 4 Prazos que Mais Confundem* | Comente **TJ** / Link na bio |
| **Sábado** | **Reel (28s)** | *A Troca de 1 Palavra no CPC (Dias Úteis só para Prazos Processuais)* | Teste grátis na bio |
| **Domingo** | **Carrossel 4:5** | *OAB 1ª Fase: A Matemática Real dos 40 Pontos (Núcleo Duro)* | Comente **OAB** / Passe R$ 97 |

---

## 4. Pipeline Remotion para Vídeos 1080×1920 Automatizados

Além de gravar a tela real no celular/PC, você também já possui no repositório a pasta `remotion/` com vídeos verticais programáticos (`1080×1920`):
- Para abrir o preview de vídeo animado: `cd remotion && npm install && npm start`
- Roteiro de locução pronto em: `remotion/ROTEIRO_V2_30S_ELEVENLABS.md`
