// Utilidad PURA - separada de lib/data/income.ts (server-only) por la misma
// razón que las demás *-utils.ts: para que un Client Component la use sin
// arrastrar next/headers al bundle.
import type { IncomeFrequency, IncomeSource } from '@/lib/database.types';

// "Quincenal" son dos pagos reales al mes (15 y 30) → ×2.
// "Semanal" es un ciclo real de calendario, no "cuatro veces al mes" → ×52/12.
const MULTIPLIER: Record<IncomeFrequency, number> = {
    mensual: 1,
    quincenal: 2,
    semanal: 52 / 12,
};

export function monthlyEquivalent(sources: IncomeSource[]): number {
    return sources.reduce((sum, s) => sum + s.amount * MULTIPLIER[s.frequency], 0);
}