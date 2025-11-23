import React, { useState } from 'react';
import { usePrescriptionEngine } from '../hooks/usePrescriptionEngine';
import { OFFENSE_TYPES } from '../utils/legalConstants';

const PrescripcionDashboard = () => {
    const { calculateExpiration, calculationResult } = usePrescriptionEngine();
    const [formData, setFormData] = useState({
        offenseType: 'LEVE',
        dateOfFacts: '',
        dateOfKnowledge: '',
        interruptions: '',
        suspensionStart: '',
        suspensionEnd: ''
    });

    const [suspensions, setSuspensions] = useState([]);

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const addSuspension = () => {
        if (formData.suspensionStart && formData.suspensionEnd) {
            setSuspensions([...suspensions, { startDate: formData.suspensionStart, endDate: formData.suspensionEnd }]);
            setFormData({ ...formData, suspensionStart: '', suspensionEnd: '' });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const interruptionsArray = formData.interruptions
            ? formData.interruptions.split(',').map(d => d.trim()).filter(d => d)
            : [];

        calculateExpiration({
            offenseType: formData.offenseType,
            dateOfFacts: formData.dateOfFacts,
            dateOfKnowledge: formData.dateOfKnowledge,
            interruptions: interruptionsArray,
            suspensions: suspensions
        });
    };

    return (
        <div className="min-h-screen bg-background font-sans text-gray-900">
            {/* Header */}
            <header className="bg-primary text-white shadow-lg">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        {/* Logo Placeholder */}
                        <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center text-primary font-bold text-xl">
                            AD
                        </div>
                        <div>
                            <h1 className="text-xl font-bold tracking-wide uppercase">Govern d'Andorra</h1>
                            <p className="text-xs text-blue-200 uppercase tracking-wider">Sistema de Gestió Disciplinària</p>
                        </div>
                    </div>
                    <div className="text-sm font-medium bg-primary-dark px-3 py-1 rounded-full">
                        Llei 1/2019
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Left Column: Form */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <h2 className="text-lg font-bold text-primary mb-4 border-b pb-2 border-gray-100">
                                Dades de l'Expedient
                            </h2>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Tipus d'Infracció</label>
                                    <select
                                        name="offenseType"
                                        value={formData.offenseType}
                                        onChange={handleInputChange}
                                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm p-2 border"
                                    >
                                        {Object.values(OFFENSE_TYPES).map((type) => (
                                            <option key={type.value} value={type.value}>
                                                {type.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="grid grid-cols-1 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Data dels Fets</label>
                                        <input
                                            type="date"
                                            name="dateOfFacts"
                                            value={formData.dateOfFacts}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm p-2 border"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Data de Coneixement</label>
                                        <input
                                            type="date"
                                            name="dateOfKnowledge"
                                            value={formData.dateOfKnowledge}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm p-2 border"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Interrupcions (separades per coma)
                                    </label>
                                    <input
                                        type="text"
                                        name="interruptions"
                                        value={formData.interruptions}
                                        onChange={handleInputChange}
                                        placeholder="YYYY-MM-DD, YYYY-MM-DD"
                                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm p-2 border"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Actes que reinicien el termini.</p>
                                </div>

                                <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Afegir Suspensió (Penal/Tramitació)</label>
                                    <div className="grid grid-cols-2 gap-2 mb-2">
                                        <input
                                            type="date"
                                            name="suspensionStart"
                                            value={formData.suspensionStart}
                                            onChange={handleInputChange}
                                            className="w-full rounded-md border-gray-300 shadow-sm text-xs p-1 border"
                                        />
                                        <input
                                            type="date"
                                            name="suspensionEnd"
                                            value={formData.suspensionEnd}
                                            onChange={handleInputChange}
                                            className="w-full rounded-md border-gray-300 shadow-sm text-xs p-1 border"
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={addSuspension}
                                        className="w-full bg-secondary text-white text-xs font-bold py-1 rounded hover:bg-secondary-dark transition-colors"
                                    >
                                        AFEGIR SUSPENSIÓ
                                    </button>
                                    {suspensions.length > 0 && (
                                        <ul className="mt-2 text-xs text-gray-600 space-y-1">
                                            {suspensions.map((s, idx) => (
                                                <li key={idx}>• {s.startDate} al {s.endDate}</li>
                                            ))}
                                        </ul>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    className="w-full bg-primary text-white font-bold py-3 px-4 rounded-md hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors shadow-md uppercase tracking-wide"
                                >
                                    Calcular Prescripció
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Right Column: Results */}
                    <div className="lg:col-span-2 space-y-6">
                        {calculationResult ? (
                            <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
                                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                                    <h3 className="text-lg font-bold text-gray-900">Resultat del Càlcul</h3>
                                    <span className={`px-3 py-1 rounded-full text-sm font-bold tracking-wide ${calculationResult.status === 'PRESCRITA'
                                            ? 'bg-status-success text-white'
                                            : 'bg-status-error text-white'
                                        }`}>
                                        {calculationResult.status}
                                    </span>
                                </div>

                                <div className="p-6">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                                        <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-center">
                                            <p className="text-sm text-blue-600 font-medium uppercase">Data de Venciment</p>
                                            <p className="text-2xl font-bold text-primary mt-1">{calculationResult.expirationDate}</p>
                                        </div>
                                        <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-center">
                                            <p className="text-sm text-blue-600 font-medium uppercase">Dies Restants</p>
                                            <p className="text-2xl font-bold text-primary mt-1">{calculationResult.daysRemaining}</p>
                                        </div>
                                        <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-center">
                                            <p className="text-sm text-blue-600 font-medium uppercase">Progrés</p>
                                            <div className="mt-2 w-full bg-gray-200 rounded-full h-2.5">
                                                <div
                                                    className="bg-primary h-2.5 rounded-full transition-all duration-500"
                                                    style={{ width: `${calculationResult.progressPercentage}%` }}
                                                ></div>
                                            </div>
                                            <p className="text-xs text-blue-600 mt-1">{Math.round(calculationResult.progressPercentage)}% completat</p>
                                        </div>
                                    </div>

                                    <div className="border-t border-gray-100 pt-6">
                                        <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-4">Traçabilitat Jurídica</h4>
                                        <div className="bg-gray-50 rounded-md p-4 border border-gray-200 font-mono text-xs text-gray-700 space-y-2 max-h-64 overflow-y-auto">
                                            {calculationResult.log.map((step, index) => (
                                                <div key={index} className="flex items-start">
                                                    <span className="text-primary mr-2">[{index + 1}]</span>
                                                    <span>{step}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                                <div className="mx-auto h-12 w-12 text-gray-400 mb-4">
                                    <svg className="h-full w-full" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-medium text-gray-900">Esperant dades</h3>
                                <p className="mt-2 text-sm text-gray-500">
                                    Introdueix les dades de l'expedient per calcular la prescripció segons la Llei 1/2019.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <footer className="bg-white border-t border-gray-200 mt-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <p className="text-center text-xs text-gray-500">
                        &copy; 2025 Govern d'Andorra. Oficina de Transformació Digital.
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default PrescripcionDashboard;
