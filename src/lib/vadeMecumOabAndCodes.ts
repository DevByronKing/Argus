import { VadeMecumArticle } from './types';
import { VADE_MECUM_OAB_ETHICS } from './vadeMecumOabEthics';
import { VADE_MECUM_CIVIL_CPC } from './vadeMecumCivilCpc';
import { VADE_MECUM_PENAL_TRIB_TRAB } from './vadeMecumPenalTribTrab';

export const EXPANDED_VADE_MECUM_ARTICLES: VadeMecumArticle[] = [
  ...VADE_MECUM_OAB_ETHICS,
  ...VADE_MECUM_CIVIL_CPC,
  ...VADE_MECUM_PENAL_TRIB_TRAB,
];
