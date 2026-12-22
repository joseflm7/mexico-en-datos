// Series que se consultan en las APIs oficiales.
// "debeContener": palabras que deben aparecer en el título oficial de la serie.
// Si no aparecen, la serie se ignora y se conservan los datos anteriores
// (así un identificador equivocado nunca mete datos incorrectos a la página).

export const DESDE = '2015-01-01';

export const BANXICO = {
  inflacion: {
    id: 'SP30578',
    debeContener: ['inflaci'],
    descripcion: 'Inflación anual del INPC (mensual)'
  },
  tipoCambio: {
    id: 'SF43718',
    debeContener: ['fix'],
    descripcion: 'Tipo de cambio FIX, pesos por dólar (diario)',
    dias: 400
  }
};

export const INEGI = {
  desocupacion: {
    id: '444612',
    debeContener: ['desocupaci'],
    descripcion: 'Tasa de desocupación nacional (mensual)'
  },
  informalidad: {
    id: '444884',
    debeContener: ['informalidad'],
    descripcion: 'Tasa de informalidad laboral (mensual)'
  },
  pib: {
    id: '735879',
    debeContener: ['producto interno bruto'],
    descripcion: 'PIB trimestral a precios constantes, serie original',
    // La API da el nivel del PIB; aquí se calcula la variación anual (vs. mismo trimestre del año anterior)
    calcularVariacionAnual: true
  }
};
