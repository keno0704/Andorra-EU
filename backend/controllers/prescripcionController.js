const { calcularPrescripcion } = require('../services/PrescriptionCalculator');

exports.calcular = (req, res) => {
    try {
        // Mapear frontend 'Leve' -> backend 'LEVE' si es necesario, o asegurar consistencia
        let { tipoInfraccion, fechaHecho, fechaConocimiento, interrupciones, suspensiones } = req.body;

        // Normalizar tipoInfraccion a mayúsculas para el servicio
        if (tipoInfraccion) tipoInfraccion = tipoInfraccion.toUpperCase().replace(' ', '_');

        if (!tipoInfraccion || !fechaHecho || !fechaConocimiento) {
            return res.status(400).json({ error: 'Faltan campos obligatorios' });
        }

        const resultado = calcularPrescripcion({
            tipoInfraccion,
            fechaHechos: fechaHecho, // Adaptar nombre de variable
            fechaConocimiento,
            interrupciones,
            suspensiones
        });

        res.json(resultado);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};
