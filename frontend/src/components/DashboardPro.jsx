import React, { useState } from 'react';
import { ShieldCheck, AlertCircle, Calendar, Clock, Info, ChevronRight, FileText, RefreshCw, Plus, Trash2, AlertTriangle } from 'lucide-react';
import { format, addMonths, differenceInDays } from 'date-fns';

const TRANSLATIONS = {
    CA: {
        title: "Govern d'Andorra",
        subtitle: "Gestió Disciplinària",
        system: "Sistema Operatiu",
        expedientData: "Dades de l'Expedient",
        infractionType: "Tipus d'Infracció",
        dateFacts: "Data dels Fets",
        dateKnowledge: "Data de Coneixement",
        startCriteria: "Criteri d'Inici de Còmput",
        startCriteriaHelp: "Seleccioneu el criteri d'inici segons la normativa aplicable al cas.",
        startCriteriaFacts: "Data dels Fets (Art. 102.1)",
        startCriteriaKnowledge: "Data de Coneixement (Garantista)",
        interruptions: "Interrupcions (Reinicio)",
        suspensions: "Suspensions (Pausa)",
        recalculate: "Recalcular Ara",
        statusExpedient: "Estat de l'Expedient",
        risk: "Risc",
        deadline: "Data límit",
        daysLeft: "Dies Restants",
        start: "Inici",
        consumed: "Consumit",
        end: "Fi",
        legalBase: "Base Legal",
        legalFooter: "Càlcul realitzat conforme a la **Llei 1/2019**. El termini de prescripció s'interromp per qualsevol acte administratiu formal notificat, reiniciant el còmput. Les suspensions (penals o de tramitació) pausen el rellotge sense reiniciar-lo.",
        waitingData: "Esperant Dades",
        waitingDataDesc: "Introdueix les dades de l'expedient al panell esquerre per generar l'informe de prescripció.",
        types: { LEVE: 'LLEU', GRAVE: 'GREU', MUY_GRAVE: 'MOLT GREU' },
        risks: { BAJO: 'BAIX', CRÍTICO: 'CRÍTIC', ALTO: 'ALT', MEDIO: 'MITJÀ', PRESCRITO: 'PRESCRIT' },
        status: { PRESCRITO: 'PRESCRIT', VIGENTE: 'VIGENT' }
    },
    ES: {
        title: "Gobierno de Andorra",
        subtitle: "Gestión Disciplinaria",
        system: "Sistema Operativo",
        expedientData: "Datos del Expediente",
        infractionType: "Tipo de Infracción",
        dateFacts: "Fecha de los Hechos",
        dateKnowledge: "Fecha de Conocimiento",
        startCriteria: "Criterio de Inicio de Cómputo",
        startCriteriaHelp: "Seleccione el criterio de inicio según la normativa aplicable al caso.",
        startCriteriaFacts: "Fecha de los Hechos (Art. 102.1)",
        startCriteriaKnowledge: "Fecha de Conocimiento (Garantista)",
        interruptions: "Interrupciones (Reinicio)",
        suspensions: "Suspensiones (Pausa)",
        recalculate: "Recalcular Ahora",
        statusExpedient: "Estado del Expediente",
        risk: "Riesgo",
        deadline: "Fecha límite",
        daysLeft: "Días Restantes",
        start: "Inicio",
        consumed: "Consumido",
        end: "Fin",
        legalBase: "Base Legal",
        legalFooter: "Cálculo realizado conforme a la **Ley 1/2019**. El plazo de prescripción se interrumpe por cualquier acto administrativo formal notificado, reiniciando el cómputo. Las suspensiones (penales o de tramitación) pausan el reloj sin reiniciarlo.",
        waitingData: "Esperando Datos",
        waitingDataDesc: "Introduce los datos del expediente en el panel izquierdo para generar el informe de prescripción.",
        types: { LEVE: 'LEVE', GRAVE: 'GRAVE', MUY_GRAVE: 'MUY GRAVE' },
        risks: { BAJO: 'BAJO', CRÍTICO: 'CRÍTICO', ALTO: 'ALTO', MEDIO: 'MEDIO', PRESCRITO: 'PRESCRITO' },
        status: { PRESCRITO: 'PRESCRITO', VIGENTE: 'VIGENTE' }
    },
    FR: {
        title: "Gouvernement d'Andorre",
        subtitle: "Gestion Disciplinaire",
        system: "Système d'Exploitation",
        expedientData: "Données du Dossier",
        infractionType: "Type d'Infraction",
        dateFacts: "Date des Faits",
        dateKnowledge: "Date de Connaissance",
        startCriteria: "Critère de Début de Calcul",
        startCriteriaHelp: "Sélectionnez le critère de début selon la réglementation applicable au cas.",
        startCriteriaFacts: "Date des Faits (Art. 102.1)",
        startCriteriaKnowledge: "Date de Connaissance (Garantiste)",
        interruptions: "Interruptions (Redémarrage)",
        suspensions: "Suspensions (Pause)",
        recalculate: "Recalculer Maintenant",
        statusExpedient: "État du Dossier",
        risk: "Risque",
        deadline: "Date Limite",
        daysLeft: "Jours Restants",
        start: "Début",
        consumed: "Consommé",
        end: "Fin",
        legalBase: "Base Légale",
        legalFooter: "Calcul réalisé conformément à la **Loi 1/2019**. Le délai de prescription est interrompu par tout acte administratif formel notifié, redémarrant le calcul. Les suspensions (pénales ou de procédure) mettent en pause l'horloge sans la redémarrer.",
        waitingData: "En attente de données",
        waitingDataDesc: "Introduise les données du dossier dans le panneau de gauche pour générer le rapport de prescription.",
        types: { LEVE: 'LÉGÈRE', GRAVE: 'GRAVE', MUY_GRAVE: 'TRÈS GRAVE' },
        risks: { BAJO: 'FAIBLE', CRÍTICO: 'CRITIQUE', ALTO: 'ÉLEVÉ', MEDIO: 'MOYEN', PRESCRITO: 'PRESCRIT' },
        status: { PRESCRITO: 'PRESCRIT', VIGENTE: 'VIGENTE' }
    }
};

const calculateClientSide = (data) => {
    const { tipoInfraccion, fechaHechos, fechaConocimiento, interrupciones, suspensiones, criterioInicio } = data;

    if (!tipoInfraccion || tipoInfraccion === '' || !fechaHechos || !fechaConocimiento) return null;

    const PLAZOS = { 'LEVE': 2, 'GRAVE': 12, 'MUY_GRAVE': 24 };
    const meses = PLAZOS[tipoInfraccion];

    const dHechos = new Date(fechaHechos);
    const dConocimiento = new Date(fechaConocimiento);

    let start;
    if (criterioInicio === 'CONOCIMIENTO') {
        start = dConocimiento;
    } else {
        start = dHechos;
    }

    const sortedInt = interrupciones
        .map(d => new Date(d))
        .sort((a, b) => a - b)
        .filter(d => d > start);

    let base = start;
    if (sortedInt.length > 0) base = sortedInt[sortedInt.length - 1];

    let diasSusp = 0;
    suspensiones.forEach(s => {
        const i = new Date(s.inicio);
        const f = new Date(s.fin);
        if (f > i) diasSusp += differenceInDays(f, i);
    });

    let limit = addMonths(base, meses);
    if (diasSusp > 0) limit.setDate(limit.getDate() + diasSusp);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const limitCmp = new Date(limit);
    limitCmp.setHours(0, 0, 0, 0);

    const isPrescribed = today >= limitCmp;
    const daysLeft = differenceInDays(limitCmp, today);

    const totalDays = differenceInDays(limitCmp, start);
    const elapsed = differenceInDays(today, start);
    const progress = Math.min(100, Math.max(0, (elapsed / totalDays) * 100));

    let nivelRiesgo = 'BAJO';
    if (!isPrescribed) {
        if (daysLeft < 30) nivelRiesgo = 'CRÍTICO';
        else if (daysLeft < 90) nivelRiesgo = 'ALTO';
        else if (daysLeft < 180) nivelRiesgo = 'MEDIO';
    } else {
        nivelRiesgo = 'PRESCRITO';
    }

    return {
        estado: isPrescribed ? 'PRESCRITO' : 'VIGENTE',
        fechaLimite: format(limit, 'yyyy-MM-dd'),
        diasRestantes: isPrescribed ? 0 : daysLeft,
        porcentajeConsumido: Math.round(progress),
        nivelRiesgo,
        detalles: { inicio: format(start, 'yyyy-MM-dd') }
    };
};

const DashboardPro = () => {
    const [lang, setLang] = useState('CA');
    const t = TRANSLATIONS[lang];

    const [formData, setFormData] = useState({
        tipoInfraccion: '',
        fechaHechos: '',
        fechaConocimiento: '',
        criterioInicio: 'HECHOS',
        interrupciones: [],
        suspensiones: []
    });

    const [result, setResult] = useState(null);
    const [newInterrupcion, setNewInterrupcion] = useState('');
    const [newSuspension, setNewSuspension] = useState({ inicio: '', fin: '' });
    const [isRecalculating, setIsRecalculating] = useState(false);

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const addInterrupcion = () => {
        if (newInterrupcion) {
            setFormData({ ...formData, interrupciones: [...formData.interrupciones, newInterrupcion] });
            setNewInterrupcion('');
        }
    };

    const addSuspension = () => {
        if (newSuspension.inicio && newSuspension.fin) {
            setFormData({ ...formData, suspensiones: [...formData.suspensiones, { ...newSuspension }] });
            setNewSuspension({ inicio: '', fin: '' });
        }
    };

    const removeInterrupcion = (idx) => {
        const newInt = [...formData.interrupciones];
        newInt.splice(idx, 1);
        setFormData({ ...formData, interrupciones: newInt });
    };

    const removeSuspension = (idx) => {
        const newSusp = [...formData.suspensiones];
        newSusp.splice(idx, 1);
        setFormData({ ...formData, suspensiones: newSusp });
    };

    const handleRecalculate = () => {
        if (!formData.tipoInfraccion || !formData.fechaHechos || !formData.fechaConocimiento) return;

        setIsRecalculating(true);
        const calculationResult = calculateClientSide(formData);
        setResult(calculationResult);
        setTimeout(() => setIsRecalculating(false), 500);
    };

    const isFormComplete = formData.tipoInfraccion && formData.fechaHechos && formData.fechaConocimiento;

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
            <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2 sm:gap-3">
                        <div className="w-7 h-7 sm:w-8 sm:h-8 bg-blue-900 rounded-lg flex items-center justify-center text-white font-serif font-bold text-base sm:text-lg shadow-sm">
                            A
                        </div>
                        <div className="hidden sm:block">
                            <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 leading-none">{t.title}</h1>
                            <p className="text-[9px] sm:text-[10px] uppercase tracking-widest text-slate-500 font-semibold mt-0.5">{t.subtitle}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-4">
                        <div className="flex items-center gap-1">
                            {['CA', 'ES', 'FR'].map((language) => (
                                <button
                                    key={language}
                                    onClick={() => setLang(language)}
                                    className={`px-2.5 py-1.5 sm:px-2 sm:py-1 rounded text-xs font-bold cursor-pointer transition touch-manipulation ${lang === language
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200 active:bg-slate-300'
                                        }`}
                                >
                                    {language}
                                </button>
                            ))}
                        </div>
                        <div className="hidden sm:block w-px h-4 bg-slate-300"></div>
                        <div className="hidden sm:flex items-center gap-2 text-sm font-medium text-slate-600">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                            {t.system}
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8">

                    <div className="lg:col-span-4 space-y-6">
                        <div className="bg-white rounded-xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
                            <div className="p-6 space-y-6">
                                <div className="flex items-center gap-2 text-blue-900 mb-2">
                                    <FileText className="w-5 h-5" />
                                    <h2 className="text-sm font-bold uppercase tracking-wider">{t.expedientData}</h2>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t.infractionType}</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {['LEVE', 'GRAVE', 'MUY_GRAVE'].map((type) => (
                                            <button
                                                key={type}
                                                onClick={() => setFormData({ ...formData, tipoInfraccion: type })}
                                                className={`py-2 px-1 rounded-lg text-xs font-bold transition-all duration-200 border ${formData.tipoInfraccion === type
                                                        ? 'bg-blue-50 border-blue-200 text-blue-700 ring-1 ring-blue-200'
                                                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                                                    }`}
                                            >
                                                {t.types[type]}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t.dateFacts}</label>
                                        <input
                                            type="date"
                                            name="fechaHechos"
                                            value={formData.fechaHechos}
                                            onChange={handleInputChange}
                                            className="w-full bg-slate-50 border-0 ring-1 ring-slate-200 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-600 transition-all outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t.dateKnowledge}</label>
                                        <input
                                            type="date"
                                            name="fechaConocimiento"
                                            value={formData.fechaConocimiento}
                                            onChange={handleInputChange}
                                            className="w-full bg-slate-50 border-0 ring-1 ring-slate-200 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-600 transition-all outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-100">
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                                        {t.startCriteria}
                                        <div className="group relative">
                                            <Info className="w-3 h-3 text-slate-400 cursor-help" />
                                            <div className="absolute left-0 bottom-full mb-2 w-48 p-2 bg-slate-800 text-white text-[10px] rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                                                {t.startCriteriaHelp}
                                            </div>
                                        </div>
                                    </label>
                                    <div className="space-y-2">
                                        <label className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all ${formData.criterioInicio === 'HECHOS' ? 'bg-blue-50 border-blue-200 ring-1 ring-blue-200' : 'bg-white border-slate-200 hover:border-slate-300'}`}>
                                            <input
                                                type="radio"
                                                name="criterioInicio"
                                                value="HECHOS"
                                                checked={formData.criterioInicio === 'HECHOS'}
                                                onChange={handleInputChange}
                                                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                                            />
                                            <span className="ml-2 text-xs font-medium text-slate-700">{t.startCriteriaFacts}</span>
                                        </label>
                                        <label className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all ${formData.criterioInicio === 'CONOCIMIENTO' ? 'bg-blue-50 border-blue-200 ring-1 ring-blue-200' : 'bg-white border-slate-200 hover:border-slate-300'}`}>
                                            <input
                                                type="radio"
                                                name="criterioInicio"
                                                value="CONOCIMIENTO"
                                                checked={formData.criterioInicio === 'CONOCIMIENTO'}
                                                onChange={handleInputChange}
                                                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                                            />
                                            <span className="ml-2 text-xs font-medium text-slate-700">{t.startCriteriaKnowledge}</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-100">
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t.interruptions}</label>
                                    <div className="flex gap-2 mb-2">
                                        <input
                                            type="date"
                                            value={newInterrupcion}
                                            onChange={(e) => setNewInterrupcion(e.target.value)}
                                            className="flex-1 bg-slate-50 border-0 ring-1 ring-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-blue-600 outline-none"
                                        />
                                        <button onClick={addInterrupcion} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 transition">
                                            <Plus className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <div className="space-y-1">
                                        {formData.interrupciones.map((date, idx) => (
                                            <div key={idx} className="flex justify-between items-center bg-blue-50/50 px-3 py-1.5 rounded text-xs text-blue-800">
                                                <span>{date}</span>
                                                <button onClick={() => removeInterrupcion(idx)} className="text-blue-400 hover:text-red-500"><Trash2 className="w-3 h-3" /></button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-100">
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t.suspensions}</label>
                                    <div className="flex gap-2 mb-2">
                                        <input
                                            type="date"
                                            value={newSuspension.inicio}
                                            onChange={(e) => setNewSuspension({ ...newSuspension, inicio: e.target.value })}
                                            className="flex-1 bg-slate-50 border-0 ring-1 ring-slate-200 rounded-lg px-2 py-2 text-xs focus:ring-2 focus:ring-blue-600 outline-none"
                                            placeholder="Inicio"
                                        />
                                        <input
                                            type="date"
                                            value={newSuspension.fin}
                                            onChange={(e) => setNewSuspension({ ...newSuspension, fin: e.target.value })}
                                            className="flex-1 bg-slate-50 border-0 ring-1 ring-slate-200 rounded-lg px-2 py-2 text-xs focus:ring-2 focus:ring-blue-600 outline-none"
                                            placeholder="Fin"
                                        />
                                        <button onClick={addSuspension} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 transition">
                                            <Plus className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <div className="space-y-1">
                                        {formData.suspensiones.map((susp, idx) => (
                                            <div key={idx} className="flex justify-between items-center bg-amber-50/50 px-3 py-1.5 rounded text-xs text-amber-800">
                                                <span>{susp.inicio} - {susp.fin}</span>
                                                <button onClick={() => removeSuspension(idx)} className="text-amber-400 hover:text-red-500"><Trash2 className="w-3 h-3" /></button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                            </div>

                            <div className="bg-slate-50 px-6 py-4 border-t border-slate-100">
                                <button
                                    onClick={handleRecalculate}
                                    disabled={!isFormComplete}
                                    className={`w-full font-bold py-3 rounded-lg shadow-lg transition-all duration-300 flex items-center justify-center gap-2 text-sm tracking-wide uppercase ${!isFormComplete
                                            ? 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
                                            : 'bg-slate-900 hover:bg-blue-900 text-white shadow-blue-900/20'
                                        } ${isRecalculating ? 'scale-95 opacity-90' : ''}`}
                                >
                                    <RefreshCw className={`w-4 h-4 ${isRecalculating ? 'animate-spin' : ''}`} />
                                    {t.recalculate}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-8 space-y-6">
                        {result ? (
                            <>
                                <div className={`relative overflow-hidden rounded-2xl border ${result.estado === 'VIGENTE'
                                        ? 'bg-white border-emerald-100'
                                        : 'bg-white border-rose-100'
                                    } shadow-xl shadow-slate-200/50 p-8 transition-all duration-500`}>

                                    <div className={`absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl opacity-10 -mr-16 -mt-16 ${result.estado === 'VIGENTE' ? 'bg-emerald-400' : 'bg-rose-400'
                                        }`}></div>

                                    <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                                        <div>
                                            <div className="flex items-center gap-3 mb-2">
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase ${result.estado === 'VIGENTE'
                                                        ? 'bg-emerald-100 text-emerald-700'
                                                        : 'bg-rose-100 text-rose-700'
                                                    }`}>
                                                    {t.statusExpedient}
                                                </span>
                                                {result.nivelRiesgo !== 'PRESCRITO' && (
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase ${result.nivelRiesgo === 'CRÍTICO' ? 'bg-red-100 text-red-700' :
                                                            result.nivelRiesgo === 'ALTO' ? 'bg-orange-100 text-orange-700' :
                                                                result.nivelRiesgo === 'MEDIO' ? 'bg-amber-100 text-amber-700' :
                                                                    'bg-slate-100 text-slate-600'
                                                        }`}>
                                                        {t.risk}: {t.risks[result.nivelRiesgo]}
                                                    </span>
                                                )}
                                            </div>
                                            <h2 className={`text-4xl md:text-5xl font-black tracking-tight ${result.estado === 'VIGENTE' ? 'text-emerald-900' : 'text-rose-900'
                                                }`}>
                                                {t.status[result.estado]}
                                            </h2>
                                        </div>

                                        <div className="flex flex-col items-end">
                                            <div className="text-slate-500 text-sm uppercase tracking-wider font-semibold mb-1">{t.daysLeft}</div>
                                            <div className="text-5xl md:text-6xl font-black text-slate-900 tracking-tighter">
                                                {result.diasRestantes}
                                            </div>
                                            <div className="text-slate-500 text-xs uppercase tracking-wider font-medium mt-1">
                                                {result.diasRestantes === 1 ? 'día' : 'días'}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-8">
                                        <div className="flex justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                                            <span>{t.start}: {result.detalles.inicio}</span>
                                            <span>{t.consumed}: {result.porcentajeConsumido}%</span>
                                            <span>{t.end}: {result.fechaLimite}</span>
                                        </div>
                                        <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full transition-all duration-500 ${result.estado === 'VIGENTE' ? 'bg-gradient-to-r from-emerald-400 to-emerald-600' : 'bg-gradient-to-r from-rose-400 to-rose-600'
                                                    }`}
                                                style={{ width: `${result.porcentajeConsumido}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-md">
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                                                <Calendar className="w-5 h-5 text-blue-700" />
                                            </div>
                                            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.deadline}</h3>
                                        </div>
                                        <p className="text-2xl font-black text-slate-900 tracking-tight">{result.fechaLimite}</p>
                                    </div>

                                    <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-md">
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                                                <Clock className="w-5 h-5 text-amber-700" />
                                            </div>
                                            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.interruptions}</h3>
                                        </div>
                                        <p className="text-2xl font-black text-slate-900 tracking-tight">{formData.interrupciones.length}</p>
                                    </div>

                                    <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-md">
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                                                <AlertCircle className="w-5 h-5 text-purple-700" />
                                            </div>
                                            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.suspensions}</h3>
                                        </div>
                                        <p className="text-2xl font-black text-slate-900 tracking-tight">{formData.suspensiones.length}</p>
                                    </div>
                                </div>

                                <div className="bg-slate-100 rounded-lg p-4 flex items-start gap-3 text-xs text-slate-500">
                                    <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                    <p dangerouslySetInnerHTML={{ __html: t.legalFooter }}></p>
                                </div>
                            </>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                                    <ShieldCheck className="w-8 h-8 text-slate-300" />
                                </div>
                                <h3 className="text-lg font-bold text-slate-900">{t.waitingData}</h3>
                                <p className="text-slate-500 max-w-xs mx-auto mt-2">{t.waitingDataDesc}</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default DashboardPro;
