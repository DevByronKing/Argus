import { Question } from '../types';
import { CEBRASPE_QUESTIONS as BASE_CEBRASPE } from './cebraspeQuestions';
import { FGV_QUESTIONS as BASE_FGV } from './fgvQuestions';
import { FCC_QUESTIONS as BASE_FCC } from './fccQuestions';
import { VUNESP_QUESTIONS as BASE_VUNESP } from './vunespQuestions';
import { CESGRANRIO_QUESTIONS as BASE_CESGRANRIO } from './cesgranrioQuestions';
import {
  EXPANDED_CEBRASPE_QUESTIONS,
  QUADRIX_QUESTIONS,
} from './expandedCebraspeQuadrix';
import {
  EXPANDED_FGV_QUESTIONS,
  EXPANDED_FCC_QUESTIONS,
} from './expandedFgvFcc';
import {
  EXPANDED_VUNESP_QUESTIONS,
  EXPANDED_CESGRANRIO_QUESTIONS,
  IBFC_QUESTIONS,
  AOCP_QUESTIONS,
} from './expandedRegionalAndBanking';

export const CEBRASPE_QUESTIONS: Question[] = [
  ...BASE_CEBRASPE,
  ...EXPANDED_CEBRASPE_QUESTIONS,
];

export const FGV_QUESTIONS: Question[] = [
  ...BASE_FGV,
  ...EXPANDED_FGV_QUESTIONS,
];

export const FCC_QUESTIONS: Question[] = [
  ...BASE_FCC,
  ...EXPANDED_FCC_QUESTIONS,
];

export const VUNESP_QUESTIONS: Question[] = [
  ...BASE_VUNESP,
  ...EXPANDED_VUNESP_QUESTIONS,
];

export const CESGRANRIO_QUESTIONS: Question[] = [
  ...BASE_CESGRANRIO,
  ...EXPANDED_CESGRANRIO_QUESTIONS,
];

export {
  IBFC_QUESTIONS,
  AOCP_QUESTIONS,
  QUADRIX_QUESTIONS,
};

export const ALL_OFFICIAL_QUESTIONS: Question[] = [
  ...CEBRASPE_QUESTIONS,
  ...FGV_QUESTIONS,
  ...FCC_QUESTIONS,
  ...VUNESP_QUESTIONS,
  ...CESGRANRIO_QUESTIONS,
  ...IBFC_QUESTIONS,
  ...AOCP_QUESTIONS,
  ...QUADRIX_QUESTIONS,
];

export const TOTAL_QUESTIONS_COUNT = ALL_OFFICIAL_QUESTIONS.length;

export const BANCA_QUESTION_COUNTS = {
  Cebraspe: CEBRASPE_QUESTIONS.length,
  FGV: FGV_QUESTIONS.length,
  FCC: FCC_QUESTIONS.length,
  Vunesp: VUNESP_QUESTIONS.length,
  Cesgranrio: CESGRANRIO_QUESTIONS.length,
  IBFC: IBFC_QUESTIONS.length,
  'Instituto AOCP': AOCP_QUESTIONS.length,
  Quadrix: QUADRIX_QUESTIONS.length,
  Total: TOTAL_QUESTIONS_COUNT,
};
