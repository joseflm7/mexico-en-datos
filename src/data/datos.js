// Datos oficiales de México. Cada bloque indica su fuente.

export const FUENTES = {
  censo2020: {
    nombre: 'INEGI · Censo de Población y Vivienda 2020',
    url: 'https://www.inegi.org.mx/programas/ccpv/2020/'
  },
  eic2025: {
    nombre: 'INEGI · Encuesta Intercensal 2025',
    url: 'https://www.inegi.org.mx/programas/eic/2025/'
  },
  pib: {
    nombre: 'INEGI · Producto Interno Bruto trimestral (Banco de Información Económica)',
    url: 'https://www.inegi.org.mx/temas/pib/'
  },
  inpc: {
    nombre: 'Banxico (SIE) con datos del INEGI · Inflación anual del INPC',
    url: 'https://www.banxico.org.mx/SieAPIRest/service/v1/'
  },
  enoe: {
    nombre: 'INEGI · Encuesta Nacional de Ocupación y Empleo',
    url: 'https://www.inegi.org.mx/programas/enoe/15ymas/'
  },
  fix: {
    nombre: 'Banxico (SIE) · Tipo de cambio FIX',
    url: 'https://www.banxico.org.mx/tipcamb/main.do?page=tip&idioma=sp'
  },
  salud: {
    nombre: 'INEGI · Censo 2020; distribución por institución según IMCO con base en el Censo 2020',
    url: 'https://imco.org.mx/censos-de-poblacion-y-vivienda-en-mexico-20-anos-de-avance/'
  }
};

// Indicadores principales (Encuesta Intercensal 2025)
export const RESUMEN_2025 = {
  poblacion: 130911314,
  poblacion2020: 126014024,
  edadMediana: 32,
  escolaridad: 10.3,
  escolaridad2020: 9.7,
  hijosPorMujer: 1.9,
  hijosPorMujer2020: 2.1,
  mujeresPct: 51.9
};

// Población (Censo 2020) y grado promedio de escolaridad, 15 años y más (Censo 2020)
export const ESTADOS = [
  { id: 'AGS', nombre: 'Aguascalientes', poblacion: 1425607, escolaridad: 10.3 },
  { id: 'BC', nombre: 'Baja California', poblacion: 3769020, escolaridad: 10.3 },
  { id: 'BCS', nombre: 'Baja California Sur', poblacion: 798447, escolaridad: 10.3 },
  { id: 'CAM', nombre: 'Campeche', poblacion: 928363, escolaridad: 9.5 },
  { id: 'COA', nombre: 'Coahuila', poblacion: 3146771, escolaridad: 10.4 },
  { id: 'COL', nombre: 'Colima', poblacion: 731391, escolaridad: 10.0 },
  { id: 'CHS', nombre: 'Chiapas', poblacion: 5543828, escolaridad: 7.8 },
  { id: 'CHH', nombre: 'Chihuahua', poblacion: 3741869, escolaridad: 10.0 },
  { id: 'CDMX', nombre: 'Ciudad de México', poblacion: 9209944, escolaridad: 11.5 },
  { id: 'DGO', nombre: 'Durango', poblacion: 1832650, escolaridad: 9.6 },
  { id: 'GTO', nombre: 'Guanajuato', poblacion: 6166934, escolaridad: 9.0 },
  { id: 'GRO', nombre: 'Guerrero', poblacion: 3540685, escolaridad: 8.4 },
  { id: 'HGO', nombre: 'Hidalgo', poblacion: 3082841, escolaridad: 9.3 },
  { id: 'JAL', nombre: 'Jalisco', poblacion: 8348151, escolaridad: 9.9 },
  { id: 'MEX', nombre: 'Estado de México', poblacion: 16992418, escolaridad: 10.1 },
  { id: 'MIC', nombre: 'Michoacán', poblacion: 4748846, escolaridad: 8.6 },
  { id: 'MOR', nombre: 'Morelos', poblacion: 1971520, escolaridad: 9.8 },
  { id: 'NAY', nombre: 'Nayarit', poblacion: 1235456, escolaridad: 9.6 },
  { id: 'NL', nombre: 'Nuevo León', poblacion: 5784442, escolaridad: 10.7 },
  { id: 'OAX', nombre: 'Oaxaca', poblacion: 4132148, escolaridad: 8.1 },
  { id: 'PUE', nombre: 'Puebla', poblacion: 6583278, escolaridad: 9.2 },
  { id: 'QRO', nombre: 'Querétaro', poblacion: 2368467, escolaridad: 10.5 },
  { id: 'QROO', nombre: 'Quintana Roo', poblacion: 1857985, escolaridad: 10.3 },
  { id: 'SLP', nombre: 'San Luis Potosí', poblacion: 2822255, escolaridad: 9.4 },
  { id: 'SIN', nombre: 'Sinaloa', poblacion: 3026943, escolaridad: 10.3 },
  { id: 'SON', nombre: 'Sonora', poblacion: 2944840, escolaridad: 10.4 },
  { id: 'TAB', nombre: 'Tabasco', poblacion: 2402598, escolaridad: 9.6 },
  { id: 'TAM', nombre: 'Tamaulipas', poblacion: 3527735, escolaridad: 10.1 },
  { id: 'TLX', nombre: 'Tlaxcala', poblacion: 1342977, escolaridad: 9.8 },
  { id: 'VER', nombre: 'Veracruz', poblacion: 8062579, escolaridad: 8.7 },
  { id: 'YUC', nombre: 'Yucatán', poblacion: 2320898, escolaridad: 9.4 },
  { id: 'ZAC', nombre: 'Zacatecas', poblacion: 1622138, escolaridad: 9.2 }
];
export const ESCOLARIDAD_NACIONAL_2020 = 9.7;

// Meta de Banxico: 3 % ± 1 punto
export const META_BANXICO = { centro: 3, min: 2, max: 4 };

// Series económicas: se actualizan solas con scripts/actualizar.mjs (Banxico e INEGI)
export { default as SERIES } from './series.json';

// Salud (Censo 2020)
export const SALUD = {
  afiliados2010: 64.6,
  afiliados2020: 73.5,
  // Reparto de la población afiliada por institución (%), aproximado
  instituciones: [
    { nombre: 'IMSS', valor: 51 },
    { nombre: 'INSABI / Seguro Popular', valor: 35 },
    { nombre: 'ISSSTE', valor: 8 },
    { nombre: 'Otras', valor: 6 }
  ]
};
