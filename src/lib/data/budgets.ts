import { createClient } from '@/lib/supabase/server';
import type { Budget } from '@/lib/database.types';

export type BudgetWithSpent = Budget & { spent: number };

function monthRange(offset = 0) {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    const end = new Date(now.getFullYear(), now.getMonth() + offset + 1, 1);
    return { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) };
}

// Lunes a domingo de la semana actual - mismo criterio que el prototipo
// (trata el lunes como primer día). "end" es exclusivo (el lunes siguiente),
// para poder filtrar con < igual que con los rangos de mes.
function currentWeekRange() {
    const now = new Date();
    const day = now.getDay(); // 0=domingo … 6=sábado
    const offsetToMonday = day === 0 ? -6 : 1 - day;
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offsetToMonday);
    const nextMonday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 7);
    return { start: monday.toISOString().slice(0, 10), end: nextMonday.toISOString().slice(0, 10) };
}

export async function getBudgets(profileId: string): Promise<Budget[]> {
    const supabase = createClient();
    const { data } = await supabase.from('budgets').select('*').eq('profile_id', profileId).order('created_at');
    return data ?? [];
}

// Calcula el gasto de cada presupuesto según SU PROPIO período - uno mensual
// se compara contra el mes actual, uno semanal contra la semana actual (no
// contra todo el mes, que lo haría parecer "excedido" casi siempre).
export async function getBudgetsWithSpent(profileId: string): Promise<BudgetWithSpent[]> {
    const supabase = createClient();
    const budgets = await getBudgets(profileId);
    if (budgets.length === 0) return [];

    const { start: mStart, end: mEnd } = monthRange(0);
    const { start: wStart, end: wEnd } = currentWeekRange();
    const earliestStart = wStart < mStart ? wStart : mStart;

    const { data: txs } = await supabase
        .from('transactions')
        .select('category, subcategory, amount, date')
        .eq('profile_id', profileId)
        .eq('type', 'gasto')
        .gte('date', earliestStart);

    return budgets.map((b) => {
        const range = b.period === 'semanal' ? { start: wStart, end: wEnd } : { start: mStart, end: mEnd };
        const spent = (txs ?? [])
            .filter((t) => {
                if (t.category !== b.category) return false;
                // Si el presupuesto tiene subcategoría, solo cuenta lo que coincida
                // EXACTO con esa subcategoría - así "Transporte U" (bus) no se mezcla
                // con un taxi ocasional, aunque ambos sean categoría "Transporte".
                if (b.subcategory && t.subcategory !== b.subcategory) return false;
                return t.date >= range.start && t.date < range.end;
            })
            .reduce((s, t) => s + Math.abs(Number(t.amount)), 0);
        return { ...b, spent };
    });
}