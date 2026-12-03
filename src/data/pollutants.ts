import type { Pollutant } from '../types/normativa';

export const POLLUTANTS: Pollutant[] = [
  {
    id: 'pm25',
    commonName: 'Material Particulado PM2.5',
    chemicalFormula: 'PM2.5',
    casNumber: 'No aplica (mezcla heterogénea)',
    synonyms: ['PM₂.₅', 'PM 2.5', 'partículas finas', 'material particulado fino', 'fine particulate matter'],
    group: 'material_particulado',
    classification: 'Contaminante criterio — Aerosol atmosférico (diámetro aerodinámico ≤ 2,5 µm)',
    description:
      'Fracción fina de partículas sólidas y gotas líquidas suspendidas en el aire con diámetro aerodinámico igual o inferior a 2,5 micrómetros. Incluye partículas primarias y secundarias (sulfatos, nitratos, carbono elemental y compuestos orgánicos).',
    emissionSources: [
      'Combustión de combustibles fósiles en vehículos automotores (especialmente diésel)',
      'Centrales termoeléctricas y calderas industriales',
      'Procesos minero-metalúrgicos y fundiciones',
      'Fabricación de cemento, cal y procesos de combustión industrial',
      'Quema de biomasa, incendios forestales y formación atmosférica secundaria a partir de SO2, NOx y COV',
    ],
    environmentalEffects:
      'Reducción severa de la visibilidad atmosférica (bruma fotoquímica), alteración del balance radiativo climático, acidificación de ecosistemas y deposición de metales y compuestos orgánicos sobre suelos y cuerpos de agua.',
    toxicologySummary:
      'Penetra profundamente hasta los alvéolos pulmonares y puede acceder al torrente sanguíneo. La exposición a corto y largo plazo se asocia con mortalidad cardiovascular y respiratoria, cardiopatía isquémica, accidente cerebrovascular, EPOC, infecciones respiratorias bajas y cáncer de pulmón (IARC Grupo 1 para material particulado del aire exterior).',
    toxicologySource: 'WHO Global Air Quality Guidelines (2021), Cap. 3.2; IARC Monographs Vol. 109.',
    measurementParameters: ['Concentración másica 24 horas (µg/m³)', 'Media aritmética anual (µg/m³)'],
    monitoringMethods: [
      'Separación inercial / filtración (Gravimetría — método de referencia D.S. N.° 003-2017-MINAM)',
      'Atenuación de radiación beta (BAM — método equivalente automático)',
      'Microbalanza oscilatoria de elemento cónico (TEOM-FDMS)',
    ],
    protocolIds: ['prot-010-2019', 'prot-digesa-2005', 'lin-modelamiento-2026'],
    consultCount: 412,
  },
  {
    id: 'pm10',
    commonName: 'Material Particulado PM10',
    chemicalFormula: 'PM10',
    casNumber: 'No aplica (mezcla heterogénea)',
    synonyms: ['PM₁₀', 'PM 10', 'partículas respirables', 'polvo inhalable', 'particulate matter 10'],
    group: 'material_particulado',
    classification: 'Contaminante criterio — Aerosol atmosférico (diámetro aerodinámico ≤ 10 µm)',
    description:
      'Partículas suspendidas en la atmósfera con diámetro aerodinámico igual o inferior a 10 micrómetros, que abarcan tanto la fracción gruesa (2,5–10 µm) como la fracción fina (≤ 2,5 µm). Sirve además como matriz de evaluación normativa para metales pesados en aire (Pb, As, Cd, Cr).',
    emissionSources: [
      'Resuspensión de polvo de vías no pavimentadas y actividades de construcción',
      'Operaciones mineras a tajo abierto, chancado, molienda y transporte de mineral',
      'Hornos de la industria cementera y procesos de calcinación',
      'Emisiones de combustión vehicular e industrial',
      'Fuentes naturales (erosión eólica de suelos áridos y spray marino)',
    ],
    environmentalEffects:
      'Sedimentación sobre vegetación afectando la fotosíntesis, deterioro de superficies urbanas y reducción de visibilidad local.',
    toxicologySummary:
      'Alcanza las vías respiratorias superiores e inferiores (tráquea y bronquios). Se asocia con exacerbación de asma, bronquitis crónica, disminución de la función pulmonar y aumento de hospitalizaciones por causas respiratorias y cardiovasculares.',
    toxicologySource: 'WHO Global Air Quality Guidelines (2021), Cap. 3.3; US EPA Integrated Science Assessment for PM.',
    measurementParameters: ['Concentración másica 24 horas (µg/m³)', 'Media aritmética anual (µg/m³)'],
    monitoringMethods: [
      'Separación inercial / filtración (Gravimetría de alto o bajo volumen — D.S. N.° 003-2017-MINAM)',
      'Atenuación de radiación beta (BAM)',
      'Microbalanza oscilatoria (TEOM)',
    ],
    protocolIds: ['prot-010-2019', 'prot-digesa-2005', 'lin-modelamiento-2026'],
    consultCount: 365,
  },
  {
    id: 'so2',
    commonName: 'Dióxido de Azufre',
    chemicalFormula: 'SO2',
    casNumber: '7446-09-5',
    synonyms: ['SO₂', 'anhídrido sulfuroso', 'sulfur dioxide', 'dióxido de azufre'],
    group: 'gases',
    classification: 'Contaminante criterio — Gas inorgánico ácido',
    description:
      'Gas incoloro de olor penetrante e irritante, altamente soluble en agua, originado principalmente por la oxidación del azufre contenido en combustibles fósiles y concentrados minerales sulfurados.',
    emissionSources: [
      'Fundiciones y refinerías minero-metalúrgicas (tostación y fusión de sulfuros)',
      'Centrales termoeléctricas que operan con carbón o petróleo residual',
      'Refinerías de petróleo y procesamiento de hidrocarburos',
      'Plantas de fabricación de cemento y cal',
      'Transporte motorizado con combustibles de alto contenido de azufre',
    ],
    environmentalEffects:
      'Precursor directo de lluvia ácida (ácido sulfúrico) y de material particulado secundario (sulfatos). Provoca acidificación de suelos y cuerpos de agua, necrosis foliar en vegetación y corrosión de materiales.',
    toxicologySummary:
      'Irrita rápidamente las mucosas del tracto respiratorio superior, induciendo broncoconstricción, incremento de la resistencia de las vías aéreas y exacerbación de síntomas en personas con asma, incluso tras exposiciones breves.',
    toxicologySource: 'WHO Global Air Quality Guidelines (2021), Cap. 3.6; US EPA NAAQS SO2 Review.',
    measurementParameters: ['Media 24 horas (µg/m³)', 'Concentración horaria (µg/m³ o ppb)', 'Emisión en fuente fija (mg/Nm³ o t/d)'],
    monitoringMethods: [
      'Fluorescencia ultravioleta (método automático — D.S. N.° 003-2017-MINAM)',
      'EPA Method 6 / 6C para emisiones en fuentes estacionarias',
      'Sistemas de Monitoreo Continuo de Emisiones (CEMS — PS-2)',
    ],
    protocolIds: ['prot-010-2019', 'prot-digesa-2005', 'lin-modelamiento-2026'],
    consultCount: 318,
  },
  {
    id: 'no2',
    commonName: 'Dióxido de Nitrógeno',
    chemicalFormula: 'NO2',
    casNumber: '10102-44-0',
    synonyms: ['NO₂', 'óxidos de nitrógeno', 'NOx', 'nitrogen dioxide', 'dióxido de nitrógeno'],
    group: 'gases',
    classification: 'Contaminante criterio — Gas oxidante inorgánico',
    description:
      'Gas pardo-rojizo altamente reactivo perteneciente a la familia de los óxidos de nitrógeno (NOx). Se forma por combustión a altas temperaturas y por oxidación atmosférica del monóxido de nitrógeno (NO).',
    emissionSources: [
      'Parque automotor (motores de combustión interna a gasolina y diésel)',
      'Unidades de generación termoeléctrica (turbinas a gas, calderas, motores estacionarios)',
      'Refinación de hidrocarburos y hornos de cemento',
      'Calderas industriales y combustión comercial',
    ],
    environmentalEffects:
      'Precursor fundamental del ozono troposférico (O3) y de aerosoles secundarios de nitrato (PM2.5). Contribuye a la lluvia ácida y a la eutrofización de ecosistemas terrestres y acuáticos.',
    toxicologySummary:
      'Gas oxidante que penetra hacia las vías respiratorias inferiores. La exposición crónica y aguda se asocia con inflamación de vías respiratorias, incremento de síntomas asmáticos en población infantil, mayor susceptibilidad a infecciones respiratorias y mortalidad por causas respiratorias.',
    toxicologySource: 'WHO Global Air Quality Guidelines (2021), Cap. 3.5; Directiva (UE) 2008/50/CE.',
    measurementParameters: ['Concentración horaria 1 h (µg/m³ o ppb)', 'Media aritmética anual (µg/m³ o ppb)', 'NOx en chimenea (mg/Nm³)'],
    monitoringMethods: [
      'Quimioluminiscencia (método automático — D.S. N.° 003-2017-MINAM)',
      'EPA Method 7E para fuentes estacionarias',
      'CEMS conforme a EPA PS-2 (D.S. N.° 030-2021-MINAM)',
    ],
    protocolIds: ['prot-010-2019', 'prot-digesa-2005', 'lin-modelamiento-2026'],
    consultCount: 294,
  },
  {
    id: 'co',
    commonName: 'Monóxido de Carbono',
    chemicalFormula: 'CO',
    casNumber: '630-08-0',
    synonyms: ['monóxido de carbono', 'carbon monoxide', 'gas carbónico incompleto'],
    group: 'gases',
    classification: 'Contaminante criterio — Gas asfixiante inorgánico',
    description:
      'Gas incoloro, inodoro e insípido generado por la combustión incompleta de combustibles carbonáceos (gasolina, diésel, gas natural, carbón y biomasa) cuando el aporte de oxígeno es insuficiente.',
    emissionSources: [
      'Vehículos automotores con motores de encendido por chispa (gasolina/GLP) en tráfico congestionado',
      'Unidades de craqueo catalítico en refinerías de hidrocarburos',
      'Procesos industriales de combustión incompleta y siderurgia',
      'Quema de residuos y biomasa',
    ],
    environmentalEffects:
      'Participa indirectamente en la química troposférica como precursor menor de ozono y afecta el tiempo de residencia del metano al reaccionar con radicales hidroxilo (OH).',
    toxicologySummary:
      'Se une a la hemoglobina con afinidad ~200–250 veces superior al oxígeno formando carboxihemoglobina (COHb), reduciendo el transporte de oxígeno a tejidos críticos (miocardio y sistema nervioso central). Riesgo elevado en personas con enfermedad coronaria.',
    toxicologySource: 'WHO Global Air Quality Guidelines (2021), Cap. 3.7; US EPA NAAQS CO Review.',
    measurementParameters: ['Concentración 1 hora (µg/m³ o ppm)', 'Media móvil 8 horas (µg/m³ o ppm)', 'Media 24 horas OMS (mg/m³)'],
    monitoringMethods: [
      'Espectroscopía infrarroja no dispersiva (NDIR — método automático D.S. N.° 003-2017-MINAM)',
      'Analizadores de gases de escape en Centros de Inspección Técnica Vehicular (R.D. N.° 037-2021-MTC/18)',
    ],
    protocolIds: ['prot-010-2019', 'prot-digesa-2005', 'man-citv-2021'],
    consultCount: 215,
  },
  {
    id: 'o3',
    commonName: 'Ozono Troposférico',
    chemicalFormula: 'O3',
    casNumber: '10028-15-6',
    synonyms: ['O₃', 'ozono', 'ozono superficial', 'ground-level ozone', 'smog fotoquímico'],
    group: 'gases',
    classification: 'Contaminante criterio — Oxidante fotoquímico secundario',
    description:
      'Contaminante atmosférico secundario que no se emite directamente, sino que se forma en la troposfera mediante reacciones fotoquímicas impulsadas por la radiación solar entre óxidos de nitrógeno (NOx) y compuestos orgánicos volátiles (COV).',
    emissionSources: [
      'Formación fotoquímica secundaria a partir de emisiones vehiculares e industriales de NOx y COV',
      'Transporte atmosférico regional a sotavento de grandes aglomeraciones urbanas',
    ],
    environmentalEffects:
      'Fuerte oxidante fitotóxico que reduce el rendimiento agrícola y daña bosques y vegetación natural (evaluado en Europa mediante el índice AOT40). También actúa como gas de efecto invernadero troposférico.',
    toxicologySummary:
      'Inflamación aguda de las vías respiratorias, disminución reversible de la función pulmonar, hiperreactividad bronquial y aumento de mortalidad y morbilidad respiratoria durante episodios estacionales de alta concentración.',
    toxicologySource: 'WHO Global Air Quality Guidelines (2021), Cap. 3.4; Directiva 2008/50/CE Anexo VII.',
    measurementParameters: ['Máxima media diaria de 8 horas (µg/m³ o ppm)', 'Promedio estación pico 6 meses OMS (µg/m³)'],
    monitoringMethods: [
      'Fotometría de absorción ultravioleta (método automático — D.S. N.° 003-2017-MINAM)',
    ],
    protocolIds: ['prot-010-2019', 'prot-digesa-2005'],
    consultCount: 198,
  },
  {
    id: 'pb',
    commonName: 'Plomo en PM10',
    chemicalFormula: 'Pb',
    casNumber: '7439-92-1',
    synonyms: ['plomo', 'lead', 'Pb en PM10', 'metal pesado plomo'],
    group: 'metales',
    classification: 'Metal pesado tóxico persistente — Regulado en fracción PM10 y emisiones minero-metalúrgicas',
    description:
      'Metal pesado neurotóxico y bioacumulable presente en el aire ambiente adherido a material particulado fino y respirable (PM10), así como en emisiones de procesos metalúrgicos e industriales.',
    emissionSources: [
      'Fundiciones y refinerías minero-metalúrgicas de metales no ferrosos',
      'Reciclaje y fundición secundaria de baterías ácido-plomo',
      'Resuspensión de suelos históricamente contaminados en zonas mineras e industriales',
      'Industria de manufactura de aleaciones y pigmentos',
    ],
    environmentalEffects:
      'No es biodegradable; persiste indefinidamente en suelos y sedimentos, acumulándose en organismos acuáticos y terrestres y alterando funciones enzimáticas y reproductivas de la fauna.',
    toxicologySummary:
      'Neurotóxico potente sin umbral seguro conocido, especialmente en niños (afecta el desarrollo cognitivo y el coeficiente intelectual). Provoca efectos hematológicos (anemia), renales, hipertensión arterial y alteraciones reproductivas.',
    toxicologySource: 'WHO Air Quality Guidelines for Europe (2nd ed.); US EPA NAAQS Lead Review; ATSDR Toxicological Profile for Lead.',
    measurementParameters: ['Concentración mensual en PM10 (µg/m³)', 'Media anual en PM10 (µg/m³)', 'Media móvil 3 meses EPA (µg/m³)', 'Emisión minero-metalúrgica (mg/m³)'],
    monitoringMethods: [
      'Muestreo PM10 seguido de Espectrofotometría de Absorción Atómica (D.S. N.° 003-2017-MINAM)',
      'EPA IO-3.3 (XRF), IO-3.4 (ICP-OES) o IO-3.5 (ICP-MS)',
    ],
    protocolIds: ['prot-010-2019', 'prot-digesa-2005'],
    consultCount: 240,
  },
  {
    id: 'as',
    commonName: 'Arsénico en PM10',
    chemicalFormula: 'As',
    casNumber: '7440-38-2',
    synonyms: ['arsénico', 'arsenic', 'As en PM10', 'metaloide arsénico'],
    group: 'metales',
    classification: 'Metaloide carcinógeno — Incorporado al ECA Aire mediante D.S. N.° 011-2023-MINAM',
    description:
      'Metaloide tóxico presente en aire ambiente principalmente en forma inorgánica asociada a material particulado menor a 10 micras (PM10), especialmente en áreas con actividad minero-metalúrgica.',
    emissionSources: [
      'Fundiciones de cobre y otros minerales sulfurados con contenido arsenical',
      'Unidades minero-metalúrgicas y procesamiento de concentrados',
      'Combustión de carbón y petróleo residual',
      'Resuspensión de relaves y suelos enriquecidos en arsénico',
    ],
    environmentalEffects:
      'Deposición atmosférica sobre suelos agrícolas y aguas superficiales con persistencia prolongada y toxicidad sobre flora y fauna acuática.',
    toxicologySummary:
      'El arsénico inorgánico inhalado está clasificado como carcinógeno humano confirmado (IARC Grupo 1), asociado a cáncer de pulmón, lesiones cutáneas, neuropatía periférica y enfermedad vascular.',
    toxicologySource: 'IARC Monographs Vol. 100C; D.S. N.° 011-2023-MINAM; WHO Air Quality Guidelines for Europe.',
    measurementParameters: ['Concentración 24 horas en PM10 (µg/m³)', 'Media aritmética anual en PM10 (µg/m³)', 'Emisión gaseosa minero-metalúrgica (mg/m³)'],
    monitoringMethods: [
      'EPA IO-3.3: Espectroscopía de Fluorescencia de Rayos X (XRF) en PM10 (D.S. N.° 011-2023-MINAM)',
      'EPA IO-3.4: Espectroscopía de Emisión Óptica por Plasma Acoplado Inductivamente (ICP-OES)',
      'EPA IO-3.5: Espectrometría de Masas por Plasma Acoplado Inductivamente (ICP-MS)',
    ],
    protocolIds: ['prot-010-2019'],
    consultCount: 226,
  },
  {
    id: 'cd',
    commonName: 'Cadmio en PM10',
    chemicalFormula: 'Cd',
    casNumber: '7440-43-9',
    synonyms: ['cadmio', 'cadmium', 'Cd en PM10'],
    group: 'metales',
    classification: 'Metal pesado carcinógeno — Incorporado al ECA Aire mediante D.S. N.° 011-2023-MINAM',
    description:
      'Metal pesado tóxico y bioacumulativo presente en el material particulado PM10 de la atmósfera, liberado por procesos térmicos metalúrgicos, combustión industrial e incineración.',
    emissionSources: [
      'Fundición y refinación de zinc, plomo y cobre',
      'Combustión de combustibles fósiles y coprocesamiento de residuos en hornos industriales',
      'Fabricación de baterías, aleaciones y pigmentos',
    ],
    environmentalEffects:
      'Alta persistencia ambiental y fácil bioacumulación en cultivos y cadenas tróficas terrestres y acuáticas.',
    toxicologySummary:
      'Nefrotóxico acumulativo (daño tubular renal), desmineralización ósea y carcinógeno humano por inhalación (IARC Grupo 1, asociado a cáncer de pulmón).',
    toxicologySource: 'IARC Monographs Vol. 100C; WHO Air Quality Guidelines for Europe; D.S. N.° 011-2023-MINAM.',
    measurementParameters: ['Concentración 24 horas en PM10 (µg/m³)', 'Media aritmética anual en PM10 (µg/m³)'],
    monitoringMethods: [
      'EPA IO-3.3 (XRF) en PM10 (D.S. N.° 011-2023-MINAM)',
      'EPA IO-3.4 (ICP-OES)',
      'EPA IO-3.5 (ICP-MS)',
    ],
    protocolIds: ['prot-010-2019'],
    consultCount: 184,
  },
  {
    id: 'cr',
    commonName: 'Cromo en PM10',
    chemicalFormula: 'Cr',
    casNumber: '7440-47-3',
    synonyms: ['cromo', 'chromium', 'Cr en PM10', 'cromo total'],
    group: 'metales',
    classification: 'Metal pesado regulado — Incorporado al ECA Aire mediante D.S. N.° 011-2023-MINAM',
    description:
      'Elemento metálico presente en la atmósfera en asociación con material particulado PM10. Su toxicidad depende del estado de oxidación, siendo los compuestos de cromo hexavalente Cr(VI) significativamente más tóxicos que el Cr(III).',
    emissionSources: [
      'Industria metalúrgica, acerías y producción de ferroaleaciones',
      'Hornos de fabricación de cemento y materiales refractarios',
      'Combustión industrial de carbón y combustibles pesados',
      'Procesos químicos, galvanizado y curtiembre',
    ],
    environmentalEffects:
      'Deposición sobre suelos y ecosistemas acuáticos; el Cr(VI) presenta elevada movilidad y toxicidad para organismos acuáticos.',
    toxicologySummary:
      'La exposición inhalatoria a compuestos de Cr(VI) causa irritación y ulceración nasal, asma ocupacional y está clasificada como carcinógena humana (IARC Grupo 1, cáncer de pulmón y senos paranasales).',
    toxicologySource: 'IARC Monographs Vol. 100C; ATSDR Toxicological Profile for Chromium; D.S. N.° 011-2023-MINAM.',
    measurementParameters: ['Concentración 24 horas en PM10 (µg/m³)', 'Media aritmética anual en PM10 (µg/m³)'],
    monitoringMethods: [
      'EPA IO-3.3 (XRF) en PM10 (D.S. N.° 011-2023-MINAM)',
      'EPA IO-3.4 (ICP-OES)',
      'EPA IO-3.5 (ICP-MS)',
    ],
    protocolIds: ['prot-010-2019'],
    consultCount: 162,
  },
  {
    id: 'hg',
    commonName: 'Mercurio Gaseoso Total',
    chemicalFormula: 'Hg',
    casNumber: '7439-97-6',
    synonyms: ['mercurio', 'mercury', 'mercurio gaseoso', 'TGM', 'Hg(0)'],
    group: 'metales',
    classification: 'Metal pesado volátil global — ECA vigente desde la aprobación del D.S. N.° 010-2019-MINAM',
    description:
      'Metal líquido volátil que en la atmósfera se encuentra predominantemente como mercurio elemental gaseoso (Hg0), con largo tiempo de residencia atmosférico y capacidad de transporte a gran distancia.',
    emissionSources: [
      'Minería aurífera artesanal y de pequeña escala (quema de amalgama)',
      'Fundiciones de metales no ferrosos y plantas de cemento',
      'Centrales termoeléctricas a carbón',
      'Incineración de residuos con contenido de mercurio',
    ],
    environmentalEffects:
      'Tras su deposición en ecosistemas acuáticos, es metilado por microorganismos a metilmercurio, bioacumulándose y biomagnificándose severamente en peces y fauna silvestre.',
    toxicologySummary:
      'El vapor de mercurio elemental inhalado se absorbe eficientemente en pulmones y atraviesa la barrera hematoencefálica, generando efectos neurotóxicos (temblores, alteraciones cognitivas y conductuales) y toxicidad renal.',
    toxicologySource: 'WHO Air Quality Guidelines for Europe; Convenio de Minamata sobre el Mercurio; D.S. N.° 003-2017-MINAM.',
    measurementParameters: ['Concentración 24 horas (µg/m³)'],
    monitoringMethods: [
      'Espectrometría de absorción atómica de vapor frío (CVAAS — método automático)',
      'Espectrometría de fluorescencia atómica de vapor frío (CVAFS — método automático)',
      'Espectrometría de absorción atómica con corrección Zeeman (D.S. N.° 003-2017-MINAM)',
    ],
    protocolIds: ['prot-010-2019'],
    consultCount: 189,
  },
  {
    id: 'h2s',
    commonName: 'Sulfuro de Hidrógeno',
    chemicalFormula: 'H2S',
    casNumber: '7783-06-4',
    synonyms: ['H₂S', 'ácido sulfhídrico', 'hydrogen sulfide', 'gas sulfhídrico'],
    group: 'inorganicos',
    classification: 'Gas inorgánico tóxico y odorífero — Regulado en ECA Aire y LMP pesquero/hidrocarburos',
    description:
      'Gas incoloro, inflamable y más denso que el aire, caracterizado por un olor a huevo podrido detectable a concentraciones muy bajas. Se genera por descomposición anaeróbica de materia orgánica y procesos petroquímicos o pesqueros.',
    emissionSources: [
      'Industria de harina y aceite de pescado (descomposición de materia prima y secadores)',
      'Explotación, procesamiento y refinación de hidrocarburos (gas ácido)',
      'Plantas de tratamiento de aguas residuales y rellenos sanitarios',
      'Actividad geotérmica y volcánica natural',
    ],
    environmentalEffects:
      'Se oxida en la atmósfera hacia dióxido de azufre (SO2) y sulfatos; causa corrosión de metales y equipos electrónicos, además de impactos severos por olores ofensivos en zonas pobladas.',
    toxicologySummary:
      'Irritante ocular y respiratorio a concentraciones bajas y moderadas; a concentraciones elevadas inhibe la citocromo c oxidasa afectando la respiración celular y el sistema nervioso central (pérdida súbita del olfato y riesgo letal agudo).',
    toxicologySource: 'WHO Air Quality Guidelines for Europe (2nd ed.); ATSDR Toxicological Profile for Hydrogen Sulfide.',
    measurementParameters: ['Media aritmética 24 horas (µg/m³)', 'Emisiones en chimenea (mg/Nm³)'],
    monitoringMethods: [
      'Fluorescencia ultravioleta con convertidor térmico (método automático — D.S. N.° 003-2017-MINAM)',
      'EPA Method 11 / 15 para emisiones de fuentes fijas',
    ],
    protocolIds: ['prot-010-2019', 'prot-digesa-2005'],
    consultCount: 207,
  },
  {
    id: 'benceno',
    commonName: 'Benceno',
    chemicalFormula: 'C6H6',
    casNumber: '71-43-2',
    synonyms: ['C₆H₆', 'benzene', 'benzol', 'COV benceno', 'compuesto orgánico volátil'],
    group: 'cov',
    classification: 'Compuesto Orgánico Volátil (COV) aromático — Carcinógeno humano confirmado',
    description:
      'Hidrocarburo aromático monocíclico altamente volátil presente en gasolinas, solventes y procesos petroquímicos. Constituye el principal COV regulado de manera específica en el ECA para Aire del Perú y la Unión Europea.',
    emissionSources: [
      'Emisiones de escape y evaporativas de vehículos automotores a gasolina',
      'Refinación, almacenamiento y despacho de hidrocarburos y combustibles',
      'Industria petroquímica y uso de solventes industriales',
      'Combustión incompleta de biomasa y combustibles fósiles',
    ],
    environmentalEffects:
      'Actúa como precursor fotoquímico en la formación de ozono troposférico y aerosoles orgánicos secundarios.',
    toxicologySummary:
      'Hematotóxico y carcinógeno humano confirmado (IARC Grupo 1). La exposición crónica por inhalación está causalmente asociada con leucemia mieloide aguda, depresión de la médula ósea y anemia aplásica. La OMS indica que no existe un nivel seguro de exposición.',
    toxicologySource: 'IARC Monographs Vol. 120; WHO Guidelines for Indoor/Outdoor Air Quality; Directiva 2008/50/CE.',
    measurementParameters: ['Media aritmética anual (µg/m³)', 'COV incluyendo benceno en hidrocarburos (mg/Nm³)'],
    monitoringMethods: [
      'Cromatografía de gases (GC-FID / GC-MS — D.S. N.° 003-2017-MINAM)',
      'EPA TO-15 (canisters) o EPA TO-17 (tubos absorbentes con desorción térmica)',
    ],
    protocolIds: ['prot-010-2019'],
    consultCount: 175,
  },
];
