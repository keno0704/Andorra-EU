import { useState } from 'react';
import { addMonths, differenceInDays, parseISO, isValid, format } from 'date-fns';
import { OFFENSE_TYPES, DATE_FORMAT } from '../utils/legalConstants';

export const usePrescriptionEngine = () => {
    const [calculationResult, setCalculationResult] = useState(null);

    const calculateExpiration = (data) => {
        const { offenseType, dateOfFacts, dateOfKnowledge, interruptions = [], suspensions = [] } = data;

        // 1. Determine Start Date (Art. 102.2)
        // "El termini de prescripció comença a comptar des del dia en què la infracció s'hagi comès."
        // However, we respect the "Knowledge" date if it favors the administration/citizen depending on interpretation.
        // For this engine, we take the earliest date as the conservative start for the prescription clock.
        const start = new Date(Math.min(new Date(dateOfFacts), new Date(dateOfKnowledge)));

        if (!isValid(start)) {
            throw new Error("Invalid dates provided");
        }

        const offenseConfig = Object.values(OFFENSE_TYPES).find(t => t.value === offenseType);
        if (!offenseConfig) throw new Error("Invalid offense type");

        let baseDate = start;
        let log = [`Inici de còmput: ${format(baseDate, 'dd/MM/yyyy')} (Art. 102.2)`];

        // 2. Handle Interruptions (Art. 102.3)
        // "La prescripció s'interromp... i torna a córrer de nou."
        // Sort interruptions chronologically
        const sortedInterruptions = interruptions
            .map(d => new Date(d))
            .sort((a, b) => a - b);

        // 3. Handle Suspensions (Art. 97 - Penal / Procedural)
        // Suspensions pause the clock. We calculate total suspension time.
        // Logic: We add the suspension duration to the final expiration date.
        let totalSuspensionDays = 0;
        suspensions.forEach(susp => {
            const sStart = new Date(susp.startDate);
            const sEnd = new Date(susp.endDate);
            const days = differenceInDays(sEnd, sStart);
            if (days > 0) {
                totalSuspensionDays += days;
                log.push(`Suspensió: ${format(sStart, 'dd/MM/yyyy')} - ${format(sEnd, 'dd/MM/yyyy')} (+${days} dies)`);
            }
        });

        // Apply interruptions
        sortedInterruptions.forEach(intDate => {
            // Check if it was already prescribed before this interruption?
            // For MVP simplicity, we assume valid interruptions reset the clock.
            baseDate = intDate;
            log.push(`Interrupció: ${format(intDate, 'dd/MM/yyyy')} (Reinici de termini)`);
        });

        // 4. Calculate Final Expiration
        let expirationDate = addMonths(baseDate, offenseConfig.months);

        // Add suspension time
        if (totalSuspensionDays > 0) {
            expirationDate.setDate(expirationDate.getDate() + totalSuspensionDays);
            log.push(`Afegits ${totalSuspensionDays} dies de suspensió al termini final.`);
        }

        const today = new Date();
        const isPrescribed = today >= expirationDate;

        // Calculate progress
        const totalDurationDays = differenceInDays(expirationDate, start);
        const elapsedDays = differenceInDays(today, start);
        const progress = Math.min(100, Math.max(0, (elapsedDays / totalDurationDays) * 100));

        const result = {
            status: isPrescribed ? 'PRESCRITA' : 'VIGENT',
            expirationDate: format(expirationDate, 'dd/MM/yyyy'),
            daysRemaining: differenceInDays(expirationDate, today),
            progressPercentage: progress,
            log
        };

        setCalculationResult(result);
        return result;
    };

    return {
        calculateExpiration,
        calculationResult
    };
};
