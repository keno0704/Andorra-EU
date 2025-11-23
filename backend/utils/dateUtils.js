/**
 * Añade meses a una fecha respetando UTC.
 * @param {string} dateStr - Fecha en formato YYYY-MM-DD.
 * @param {number} months - Cantidad de meses a sumar.
 * @returns {string} Nueva fecha en formato YYYY-MM-DD.
 */
function addMonths(dateStr, months) {
    const date = new Date(dateStr);
    date.setUTCMonth(date.getUTCMonth() + months);
    return date.toISOString().split('T')[0];
}

/**
 * Retorna la fecha menor entre dos fechas.
 * @param {string} d1 - Fecha 1.
 * @param {string} d2 - Fecha 2.
 * @returns {string} La fecha menor.
 */
function getMinDate(d1, d2) {
    return new Date(d1) < new Date(d2) ? d1 : d2;
}

/**
 * Formatea una fecha a YYYY-MM-DD.
 * @param {Date} date - Objeto Date.
 * @returns {string} Fecha formateada.
 */
function formatDate(date) {
    return date.toISOString().split('T')[0];
}

module.exports = { addMonths, getMinDate, formatDate };
