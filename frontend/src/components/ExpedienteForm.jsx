import React, { useState } from 'react';

const ExpedienteForm = ({ onSubmit, loading }) => {
    const [formData, setFormData] = useState({
        tipoInfraccion: 'Leve',
        fechaHecho: '',
        fechaConocimiento: '',
        interrupciones: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const interrupcionesArray = formData.interrupciones
            ? formData.interrupciones.split(',').map(d => d.trim()).filter(d => d)
            : [];

        onSubmit({
            ...formData,
            interrupciones: interrupcionesArray
        });
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Nuevo Expediente</h2>

            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Tipo de Infracción</label>
                <select
                    name="tipoInfraccion"
                    value={formData.tipoInfraccion}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                >
                    <option value="Leve">Leve (2 meses)</option>
                    <option value="Grave">Grave (12 meses)</option>
                    <option value="Muy Grave">Muy Grave (24 meses)</option>
                </select>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Fecha del Hecho</label>
                    <input
                        type="date"
                        name="fechaHecho"
                        value={formData.fechaHecho}
                        onChange={handleChange}
                        required
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Fecha Conocimiento</label>
                    <input
                        type="date"
                        name="fechaConocimiento"
                        value={formData.fechaConocimiento}
                        onChange={handleChange}
                        required
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                    />
                </div>
            </div>

            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700">Interrupciones (el plazo se reinicia)</label>
                <input
                    type="text"
                    name="interrupciones"
                    value={formData.interrupciones}
                    onChange={handleChange}
                    placeholder="2023-05-01, 2023-06-15"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                />
            </div>

            <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
            >
                {loading ? 'Calculando...' : 'CALCULAR PRESCRIPCIÓN'}
            </button>
        </form>
    );
};

export default ExpedienteForm;
