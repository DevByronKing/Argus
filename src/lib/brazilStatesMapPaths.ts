import { BrazilRegion } from './types';

export interface BrazilStateGeo {
  uf: string;
  name: string;
  capital: string;
  region: BrazilRegion;
  labelPos: { x: number; y: number };
  path: string;
}

export const BRAZIL_STATES_GEO: BrazilStateGeo[] = [
  // NORTE
  { uf: 'RR', name: 'Roraima', capital: 'Boa Vista', region: 'Norte', labelPos: { x: 188, y: 66 }, path: 'M152,48 L186,18 L216,38 L212,92 L182,112 L156,86 Z' },
  { uf: 'AP', name: 'Amapá', capital: 'Macapá', region: 'Norte', labelPos: { x: 320, y: 68 }, path: 'M296,52 L328,26 L348,68 L326,104 L292,92 Z' },
  { uf: 'AM', name: 'Amazonas', capital: 'Manaus', region: 'Norte', labelPos: { x: 145, y: 148 }, path: 'M30,132 L82,92 L156,86 L182,112 L212,92 L242,118 L238,186 L168,204 L98,198 L24,174 Z' },
  { uf: 'PA', name: 'Pará', capital: 'Belém', region: 'Norte', labelPos: { x: 292, y: 156 }, path: 'M212,92 L292,92 L326,104 L368,100 L376,148 L342,224 L256,226 L238,186 L242,118 Z' },
  { uf: 'AC', name: 'Acre', capital: 'Rio Branco', region: 'Norte', labelPos: { x: 56, y: 204 }, path: 'M14,186 L24,174 L98,198 L94,224 L36,220 Z' },
  { uf: 'RO', name: 'Rondônia', capital: 'Porto Velho', region: 'Norte', labelPos: { x: 148, y: 228 }, path: 'M98,198 L168,204 L192,238 L174,264 L118,252 L94,224 Z' },
  { uf: 'TO', name: 'Tocantins', capital: 'Palmas', region: 'Norte', labelPos: { x: 356, y: 236 }, path: 'M342,184 L374,174 L388,248 L368,284 L334,276 L336,224 Z' },

  // NORDESTE
  { uf: 'MA', name: 'Maranhão', capital: 'São Luís', region: 'Nordeste', labelPos: { x: 400, y: 158 }, path: 'M368,100 L422,114 L434,158 L402,218 L382,216 L374,174 L376,148 Z' },
  { uf: 'PI', name: 'Piauí', capital: 'Teresina', region: 'Nordeste', labelPos: { x: 432, y: 192 }, path: 'M422,114 L446,120 L462,184 L436,238 L402,218 L434,158 Z' },
  { uf: 'CE', name: 'Ceará', capital: 'Fortaleza', region: 'Nordeste', labelPos: { x: 478, y: 156 }, path: 'M446,120 L496,128 L504,174 L462,184 Z' },
  { uf: 'RN', name: 'Rio Grande do Norte', capital: 'Natal', region: 'Nordeste', labelPos: { x: 524, y: 160 }, path: 'M496,146 L544,152 L546,174 L504,174 Z' },
  { uf: 'PB', name: 'Paraíba', capital: 'João Pessoa', region: 'Nordeste', labelPos: { x: 524, y: 184 }, path: 'M504,174 L548,174 L548,194 L496,192 Z' },
  { uf: 'PE', name: 'Pernambuco', capital: 'Recife', region: 'Nordeste', labelPos: { x: 504, y: 204 }, path: 'M462,194 L496,192 L548,194 L546,214 L458,214 Z' },
  { uf: 'AL', name: 'Alagoas', capital: 'Maceió', region: 'Nordeste', labelPos: { x: 534, y: 224 }, path: 'M508,214 L546,214 L538,234 L506,228 Z' },
  { uf: 'SE', name: 'Sergipe', capital: 'Aracaju', region: 'Nordeste', labelPos: { x: 520, y: 242 }, path: 'M506,228 L534,234 L524,254 L500,244 Z' },
  { uf: 'BA', name: 'Bahia', capital: 'Salvador', region: 'Nordeste', labelPos: { x: 452, y: 268 }, path: 'M402,218 L436,238 L458,214 L508,214 L506,228 L500,244 L524,254 L504,332 L474,336 L418,308 L388,284 L388,248 Z' },

  // CENTRO-OESTE
  { uf: 'MT', name: 'Mato Grosso', capital: 'Cuiabá', region: 'Centro-Oeste', labelPos: { x: 246, y: 274 }, path: 'M168,204 L238,186 L256,226 L336,224 L334,276 L312,324 L224,326 L192,286 L174,264 L192,238 Z' },
  { uf: 'GO', name: 'Goiás', capital: 'Goiânia', region: 'Centro-Oeste', labelPos: { x: 348, y: 318 }, path: 'M334,276 L368,284 L388,284 L394,326 L354,362 L312,346 L312,324 Z' },
  { uf: 'DF', name: 'Distrito Federal', capital: 'Brasília', region: 'Centro-Oeste', labelPos: { x: 374, y: 308 }, path: 'M364,300 L382,300 L382,315 L364,315 Z' },
  { uf: 'MS', name: 'Mato Grosso do Sul', capital: 'Campo Grande', region: 'Centro-Oeste', labelPos: { x: 266, y: 376 }, path: 'M224,326 L312,324 L312,346 L318,388 L286,424 L236,406 L222,362 Z' },

  // SUDESTE
  { uf: 'MG', name: 'Minas Gerais', capital: 'Belo Horizonte', region: 'Sudeste', labelPos: { x: 418, y: 356 }, path: 'M388,284 L418,308 L474,336 L472,382 L434,406 L382,394 L354,362 L394,326 Z' },
  { uf: 'ES', name: 'Espírito Santo', capital: 'Vitória', region: 'Sudeste', labelPos: { x: 486, y: 378 }, path: 'M474,346 L496,352 L490,396 L472,382 Z' },
  { uf: 'RJ', name: 'Rio de Janeiro', capital: 'Rio de Janeiro', region: 'Sudeste', labelPos: { x: 458, y: 414 }, path: 'M434,406 L472,382 L490,396 L474,422 L430,420 Z' },
  { uf: 'SP', name: 'São Paulo', capital: 'São Paulo', region: 'Sudeste', labelPos: { x: 368, y: 414 }, path: 'M312,346 L354,362 L382,394 L434,406 L430,420 L388,442 L338,432 L318,388 Z' },

  // SUL
  { uf: 'PR', name: 'Paraná', capital: 'Curitiba', region: 'Sul', labelPos: { x: 326, y: 452 }, path: 'M286,424 L318,388 L338,432 L388,442 L372,474 L302,472 L282,448 Z' },
  { uf: 'SC', name: 'Santa Catarina', capital: 'Florianópolis', region: 'Sul', labelPos: { x: 342, y: 492 }, path: 'M302,472 L372,474 L368,510 L312,502 Z' },
  { uf: 'RS', name: 'Rio Grande do Sul', capital: 'Porto Alegre', region: 'Sul', labelPos: { x: 308, y: 542 }, path: 'M264,516 L312,502 L368,510 L344,568 L298,592 L254,552 Z' },
];
