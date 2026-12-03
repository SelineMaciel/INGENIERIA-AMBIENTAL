import type { NormambDataset } from '../types/normativa';
import { CATEGORIES, JURISDICTIONS } from './jurisdictionsAndCategories';
import { NORMS, NORM_RELATIONS } from './normsAndRelations';
import { POLLUTANTS } from './pollutants';
import { DOCUMENTS, PROTOCOLS } from './protocolsAndDocuments';
import { EMISSION_LIMITS, SECTORS } from './sectorsAndEmissions';
import { STANDARDS } from './standards';

export const INITIAL_DATASET: NormambDataset = {
  jurisdictions: JURISDICTIONS,
  categories: CATEGORIES,
  norms: NORMS,
  relations: NORM_RELATIONS,
  pollutants: POLLUTANTS,
  standards: STANDARDS,
  sectors: SECTORS,
  emissionLimits: EMISSION_LIMITS,
  protocols: PROTOCOLS,
  documents: DOCUMENTS,
};

export const ACADEMIC_TEAM = {
  university: 'Universidad Nacional de Moquegua',
  program: 'Escuela Profesional de Ingeniería Ambiental',
  advisor: 'VALERIANO ZAPANA, JOSE ANTONIO',
  members: [
    { name: 'CORDERO CONDORI, BERLY SHIRO JOSHUA', role: 'Frontend y experiencia de usuario' },
    { name: 'CHAPOÑAN SIESQUEN, CESAR ANTHONY', role: 'Backend y base de datos' },
    { name: 'HUALLPA LIMA, OLENKA FIORELA', role: 'Investigación y estructuración normativa' },
    { name: 'PALOMINO APAZA, ANDERSON JOEL ESMIT', role: 'Análisis comparativo, contaminantes y visualización' },
    { name: 'YUPANQUI RAMOS, GUSTAVO FERNANDO', role: 'Investigación documental y validación normativa' },
  ],
};
