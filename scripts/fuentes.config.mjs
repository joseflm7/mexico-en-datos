// Series que se consultan en las APIs oficiales.
// "debeContener": palabras que deben aparecer en el título oficial de la serie.
// Si no aparecen, la serie se ignora y se conservan los datos anteriores
// (así un identificador equivocado nunca mete datos incorrectos a la página).

export const DESDE = '2015-01-01';

export const BANXICO = {
  inflacion: {
    id: 'SP30578',
    // Banxico la titula "Índice Nacional de Precios al consumidor variación anual"
    debeContener: ['precios', 'variacion anual'],
    descripcion: 'Inflación anual del INPC (mensual)'
  },
  tipoCambio: {
    id: 'SF43718',
    debeContener: ['fix'],
    descripcion: 'Tipo de cambio FIX, pesos por dólar (diario)',
    dias: 400
  }
};

// Fuente de datos de la API del INEGI (antes "BIE"; ahora "BIE-BISE")
export const INEGI_FUENTE = 'BIE-BISE';

// Claves verificadas en el Banco de Información Económica (BIE) del INEGI, dic. 2026
export const INEGI = {
  desocupacion: {
    id: '444666',
    debeContener: ['desocupaci'],
    descripcion: 'Tasa de desocupación, nacional, población total (ENOE mensual)'
  },
  informalidad: {
    id: '444673',
    debeContener: ['informalidad'],
    descripcion: 'Tasa de informalidad laboral 1, nacional, población total (ENOE mensual)'
  },
  pib: {
    id: '733855',
    debeContener: ['producto interno bruto'],
    descripcion: 'PIB trimestral, variación anual de los valores a precios de 2018'
  }
};
