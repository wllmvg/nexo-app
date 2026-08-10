import type { Goal, GoalContribution } from '@/lib/database.types';

// Suma de aportes menos retiros — sin filtrar por persona, el total real
// ahorrado en la meta entre ambos.
export function goalBalance(contributions: Pick<GoalContribution, 'type' | 'amount'>[]): number {
    return contributions.reduce((s, c) => s + (c.type === 'aporte' ? Number(c.amount) : -Number(c.amount)), 0);
}

// La meta con la fecha límite más próxima (sin fecha = al final) — para el
// widget "Meta en pareja más cercana" del dashboard.
export function nearestGoal<T extends Pick<Goal, 'target_date'>>(goals: T[]): T | null {
    if (goals.length === 0) return null;
    return [...goals].sort((a, b) => {
        if (!a.target_date) return 1;
        if (!b.target_date) return -1;
        return a.target_date < b.target_date ? -1 : 1;
    })[0] ?? null;
}
