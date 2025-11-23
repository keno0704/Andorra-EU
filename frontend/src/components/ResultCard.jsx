import React from 'react';

const ResultCard = ({ result }) => {
    if (!result) return null;

    const { prescrita, fechaVencimiento, pasos } = result;
    const bgColor = prescrita ? 'bg-green-100 border-green-500' : 'bg-red-100 border-red-500';
    const textColor = prescrita ? 'text-green-800' : 'text-red-800';
    const title = prescrita ? 'PRESCRITA' : 'VIGENTE';

    return (
        <div className={`mt-6 p-6 rounded-lg border-l-4 shadow-md ${bgColor}`}>
            <div className="flex justify-between items-center mb-4">
                <h2 className={`text-2xl font-bold ${textColor}`}>{title}</h2>
                <span className="text-gray-600 font-medium">Vence: {fechaVencimiento}</span>
            </div>

            <div className="bg-white bg-opacity-50 p-4 rounded">
                <h3 className="font-semibold mb-2 text-gray-700">Detalle del Cálculo:</h3>
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                    {pasos.map((paso, index) => (
                        <li key={index}>{paso}</li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default ResultCard;
