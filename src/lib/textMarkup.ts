export type TextMarkupMode = 'mark' | 'strike';
export type WordMarkupMap = Record<number, TextMarkupMode>;

export interface TextToken {
  index: number;
  text: string;
  isWhitespace: boolean;
}

function normalizeWord(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/^[.,;?!:()"'«»[\]{}]+|[.,;?!:()"'«»[\]{}]+$/g, '')
    .trim();
}

export function tokenizeStatement(statement: string): TextToken[] {
  return statement.split(/(\s+)/).map((text, index) => ({
    index,
    text,
    isWhitespace: /^\s+$/.test(text) || text.length === 0,
  }));
}

export function toggleWordMarkup(
  current: WordMarkupMap,
  tokenIndex: number,
  mode: TextMarkupMode
): WordMarkupMap {
  const next: WordMarkupMap = { ...current };
  if (next[tokenIndex] === mode) {
    delete next[tokenIndex];
  } else {
    next[tokenIndex] = mode;
  }
  return next;
}

export function applyTokenIndicesMarkup(
  current: WordMarkupMap,
  tokenIndices: number[],
  mode: TextMarkupMode
): WordMarkupMap {
  if (tokenIndices.length === 0) return current;
  const allAlreadySame = tokenIndices.every((idx) => current[idx] === mode);
  const next: WordMarkupMap = { ...current };
  for (const idx of tokenIndices) {
    if (allAlreadySame) {
      delete next[idx];
    } else {
      next[idx] = mode;
    }
  }
  return next;
}

/**
 * Fallback baseado em texto selecionado que busca sequências exatas de palavras (sem substring falsa
 * como "medida" marcando "da"), preservando espaçamento e alternando quando já marcado.
 */
export function applySelectedTextMarkup(
  statement: string,
  current: WordMarkupMap,
  selectedText: string,
  mode: TextMarkupMode
): WordMarkupMap {
  const selectedWords = selectedText
    .trim()
    .split(/\s+/)
    .map(normalizeWord)
    .filter(Boolean);

  if (selectedWords.length === 0) return current;

  const tokens = tokenizeStatement(statement);
  const wordTokens = tokens.filter((t) => !t.isWhitespace);
  const matchedIndices: number[] = [];

  for (let i = 0; i <= wordTokens.length - selectedWords.length; i++) {
    let allMatch = true;
    for (let j = 0; j < selectedWords.length; j++) {
      const candidate = normalizeWord(wordTokens[i + j].text);
      const target = selectedWords[j];
      const matchesSingle =
        selectedWords.length === 1
          ? candidate === target
          : j === 0 || j === selectedWords.length - 1
            ? candidate === target || candidate.includes(target)
            : candidate === target;
      if (!matchesSingle) {
        allMatch = false;
        break;
      }
    }
    if (allMatch) {
      for (let j = 0; j < selectedWords.length; j++) {
        matchedIndices.push(wordTokens[i + j].index);
      }
      if (selectedWords.length > 1) break;
    }
  }

  return applyTokenIndicesMarkup(current, matchedIndices, mode);
}
