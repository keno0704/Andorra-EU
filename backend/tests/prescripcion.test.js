const { calcularPrescripcion } = require('../services/PrescriptionCalculator');
const { subMonths, subDays, format } = require('date-fns');

const formatDate = (date) => format(date, 'yyyy-MM-dd');

describe('PrescriptionCalculator - Validación Jurídica (Ley 1/2019)', () => {

  const HOY = new Date();

  it('Caso 1: Prescripción por Hechos (GRAVE - 13 meses)', () => {
    // Hechos ocurrieron hace 13 meses. Plazo GRAVE es 12 meses.
    // Resultado esperado: PRESCRITO
    const fechaHechos = formatDate(subMonths(HOY, 13));

    const resultado = calcularPrescripcion({
      tipoInfraccion: 'GRAVE',
      fechaHechos: fechaHechos,
      fechaConocimiento: fechaHechos, // Irrelevante con criterio HECHOS
      criterioInicio: 'HECHOS'
    });

    expect(resultado.estado).toBe('PRESCRITO');
    expect(resultado.nivelRiesgo).toBe('PRESCRITO');
  });

  it('Caso 2: Vigencia por Conocimiento (Garantista)', () => {
    // Hechos hace 13 meses (Prescrito si fuera por hechos)
    // Conocimiento hace 2 meses (Vigente, plazo 12 meses)
    // Criterio: CONOCIMIENTO -> Resultado esperado: VIGENTE
    const fechaHechos = formatDate(subMonths(HOY, 13));
    const fechaConocimiento = formatDate(subMonths(HOY, 2));

    const resultado = calcularPrescripcion({
      tipoInfraccion: 'GRAVE',
      fechaHechos: fechaHechos,
      fechaConocimiento: fechaConocimiento,
      criterioInicio: 'CONOCIMIENTO'
    });

    expect(resultado.estado).toBe('VIGENTE');
    expect(resultado.detalles.criterioUsado).toBe('CONOCIMIENTO');
  });

  it('Caso 3: Interrupción reinicia el cómputo (LEVE)', () => {
    // Leve (2 meses). Hechos hace 3 meses (estaría prescrito).
    // Interrupción válida hace 1 mes.
    // Resultado esperado: VIGENTE (Reinició hace 1 mes, quedan 1 mes)
    const fechaHechos = formatDate(subMonths(HOY, 3));
    const fechaInterrupcion = formatDate(subMonths(HOY, 1));

    const resultado = calcularPrescripcion({
      tipoInfraccion: 'LEVE',
      fechaHechos: fechaHechos,
      fechaConocimiento: fechaHechos,
      interrupciones: [fechaInterrupcion]
    });

    expect(resultado.estado).toBe('VIGENTE');
    expect(resultado.detalles.ultimaBase).toBe(fechaInterrupcion);
  });

  it('Caso 4: Suspensión extiende el plazo (GRAVE)', () => {
    // Grave (12 meses). Hechos hace 11 meses y 20 días.
    // Quedarían ~10 días sin suspensión.
    // Suspensión de 2 meses (60 días).
    // Resultado esperado: VIGENTE (Se extiende fecha límite)
    const fechaHechos = formatDate(subDays(subMonths(HOY, 11), 20));
    const inicioSusp = formatDate(subMonths(HOY, 5));
    const finSusp = formatDate(subMonths(HOY, 3)); // 2 meses de suspensión

    const resultado = calcularPrescripcion({
      tipoInfraccion: 'GRAVE',
      fechaHechos: fechaHechos,
      fechaConocimiento: fechaHechos,
      suspensiones: [{ inicio: inicioSusp, fin: finSusp }]
    });

    expect(resultado.estado).toBe('VIGENTE');
    expect(resultado.detalles.diasSuspension).toBeGreaterThan(58); // Aprox 60 días
  });

  it('Caso 5: Validación de Errores', () => {
    expect(() => {
      calcularPrescripcion({
        tipoInfraccion: 'INEXISTENTE',
        fechaHechos: '2023-01-01',
        fechaConocimiento: '2023-01-01'
      });
    }).toThrow(/Tipo de infracción inválido/);

    expect(() => {
      calcularPrescripcion({
        tipoInfraccion: 'LEVE',
        fechaHechos: 'invalid-date',
        fechaConocimiento: '2023-01-01'
      });
    }).toThrow(/Fechas.*inválidas/);
  });

});
