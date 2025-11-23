const { addMonths, differenceInDays, isValid } = require('date-fns');

/**
 * Constantes de plazos de prescripción según Ley 1/2019.
 * @constant {Object}
 */
const PLAZOS = {
    'LEVE': { meses: 2 },
    'GRAVE': { meses: 12 },
    'MUY_GRAVE': { meses: 24 }
};

/**
 * Calcula la fecha de prescripción de una infracción disciplinaria.
 * Implementa la lógica de la Ley 1/2019, incluyendo interrupciones y suspensiones.
 *
 * @param {Object} params - Parámetros de cálculo.
 * @param {string} params.tipoInfraccion - Tipo de infracción ('LEVE', 'GRAVE', 'MUY_GRAVE').
 * @param {string} params.fechaHechos - Fecha de los hechos (ISO 8601 YYYY-MM-DD).
 * @param {string} params.fechaConocimiento - Fecha de conocimiento (ISO 8601 YYYY-MM-DD).
 * @param {string} [params.criterioInicio='HECHOS'] - Criterio de inicio ('HECHOS' o 'CONOCIMIENTO').
 * @param {string[]} [params.interrupciones=[]] - Lista de fechas de interrupción (ISO 8601).
 * @param {Array<{inicio: string, fin: string}>} [params.suspensiones=[]] - Lista de periodos de suspensión.
 * @returns {Object} Resultado del cálculo con estado, fechas y detalles.
 * @throws {Error} Si los parámetros de entrada son inválidos.
 */
function calcularPrescripcion({
    tipoInfraccion,
    fechaHechos,
    fechaConocimiento,
    criterioInicio = 'HECHOS',
    interrupciones = [],
    suspensiones = []
}) {
    // 1. Validación de Entradas
    const plazoConfig = PLAZOS[tipoInfraccion];
    if (!plazoConfig) {
        throw new Error(`Tipo de infracción inválido: ${tipoInfraccion}`);
    }

    const fechaHechosObj = new Date(fechaHechos);
    const fechaConocimientoObj = new Date(fechaConocimiento);

    if (!isValid(fechaHechosObj) || !isValid(fechaConocimientoObj)) {
        throw new Error('Las fechas de hechos o conocimiento no son válidas.');
    }

    // 2. Determinación del Inicio del Cómputo (Inversión de Control)
    let fechaInicioOriginal;
    const logCalculo = [];

    if (criterioInicio === 'CONOCIMIENTO') {
        fechaInicioOriginal = fechaConocimientoObj;
        logCalculo.push(`Inicio: Fecha Conocimiento (${fechaConocimiento})`);
    } else {
        fechaInicioOriginal = fechaHechosObj;
        logCalculo.push(`Inicio: Fecha Hechos (${fechaHechos})`);
    }

    let fechaComputoActual = fechaInicioOriginal;

    // 3. Procesamiento de Interrupciones (Reinicio del Plazo)
    const interrupcionesValidas = interrupciones
        .map(fecha => new Date(fecha))
        .filter(fecha => isValid(fecha))
        .sort((a, b) => a - b)
        .filter(fecha => fecha > fechaComputoActual);

    for (const fechaInterrupcion of interrupcionesValidas) {
        fechaComputoActual = fechaInterrupcion;
        logCalculo.push(`Interrupción: ${fechaInterrupcion.toISOString().split('T')[0]} (Reinicio)`);
    }

    // 4. Cálculo de Fecha Límite Base
    let fechaLimiteEstimada = addMonths(fechaComputoActual, plazoConfig.meses);

    // 5. Procesamiento de Suspensiones (Pausa del Plazo)
    let totalDiasSuspension = 0;
    for (const suspension of suspensiones) {
        const inicioSuspension = new Date(suspension.inicio || suspension.fechaInicio);
        const finSuspension = new Date(suspension.fin || suspension.fechaFin);

        if (isValid(inicioSuspension) && isValid(finSuspension) && finSuspension > inicioSuspension) {
            if (inicioSuspension >= fechaComputoActual) {
                const diasSuspension = differenceInDays(finSuspension, inicioSuspension);
                totalDiasSuspension += diasSuspension;
                logCalculo.push(`Suspensión: ${diasSuspension} días`);
            }
        }
    }

    if (totalDiasSuspension > 0) {
        fechaLimiteEstimada.setDate(fechaLimiteEstimada.getDate() + totalDiasSuspension);
        logCalculo.push(`Total Suspensión: +${totalDiasSuspension} días`);
    }

    // 6. Evaluación Final de Estado y Riesgo
    const fechaActual = new Date();
    fechaActual.setHours(0, 0, 0, 0);

    const fechaLimiteFinal = new Date(fechaLimiteEstimada);
    fechaLimiteFinal.setHours(0, 0, 0, 0);

    const estaPrescrito = fechaActual >= fechaLimiteFinal;
    const diasRestantes = differenceInDays(fechaLimiteFinal, fechaActual);

    // Cálculo de porcentaje consumido
    const duracionTotal = differenceInDays(fechaLimiteFinal, fechaComputoActual);
    const diasTranscurridos = differenceInDays(fechaActual, fechaComputoActual);
    let porcentajeConsumido = 0;

    if (duracionTotal > 0) {
        porcentajeConsumido = (diasTranscurridos / duracionTotal) * 100;
    }
    porcentajeConsumido = Math.min(100, Math.max(0, Math.round(porcentajeConsumido)));

    // Semáforo de Riesgo
    let nivelRiesgo = 'BAJO';
    if (!estaPrescrito) {
        if (diasRestantes < 30) nivelRiesgo = 'CRÍTICO';
        else if (diasRestantes < 90) nivelRiesgo = 'ALTO';
        else if (diasRestantes < 180) nivelRiesgo = 'MEDIO';
    } else {
        nivelRiesgo = 'PRESCRITO';
    }

    return {
        estado: estaPrescrito ? 'PRESCRITO' : 'VIGENTE',
        fechaLimite: fechaLimiteFinal.toISOString().split('T')[0],
        diasRestantes: estaPrescrito ? 0 : diasRestantes,
        porcentajeConsumido,
        nivelRiesgo,
        detalles: {
            criterioUsado: criterioInicio,
            inicioComputo: fechaInicioOriginal.toISOString().split('T')[0],
            ultimaBase: fechaComputoActual.toISOString().split('T')[0],
            diasSuspension: totalDiasSuspension,
            log: logCalculo
        }
    };
}

module.exports = { calcularPrescripcion };
