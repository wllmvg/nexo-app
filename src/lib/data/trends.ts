import { createClient } from '@/lib/supabase/server';
import { TRANSFER_CATEGORY } from '@/lib/categories';
import type { Transaction } from '@/lib/database.types';

export type MonthTrend = {
    month: string; // YYYY-MM
    income: number;
    expenses: number;
    topCategory: { category: string; amount: number } | null;
};

export type TrendsResult = { trends: MonthTrend[]; transactions: Transaction[] };

function monthRangeFor(monthStr: string) {
    const [y, m] = monthStr.split('-').map(Number);
    const start = new Date(y ?? 1970, (m ?? 1) - 1, 1);
    const end = new Date(y ?? 1970, m ?? 1, 1);
    return { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) };
}

function monthOffset(monthsAgo: number): string {
    const d = new Date();
    d.setMonth(d.getMonth() - monthsAgo);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

// Una sola consulta trae todas las transacciones de los últimos 6 meses —
// de ahí se derivan tanto los totales agregados (para las barras) como la
// lista cruda (para el tooltip de hover, que se calcula en el cliente sin
// volver a pedirle nada al servidor).
export async function getTrendsData(profileId: string): Promise<TrendsResult> {
    const supabase = createClient();
    const months = Array.from({ length: 6 }, (_, i) => monthOffset(5 - i));
    const earliest = monthRangeFor(monthOffset(5)).start;

    const { data: txs } = await supabase
        .from('transactions')
        .select('*')
        .eq('profile_id', profileId)
        .neq('category', TRANSFER_CATEGORY)
        .gte('date', earliest)
        .order('date', { ascending: false });

    const transactions = txs ?? [];

    const trends: MonthTrend[] = months.map((month) => {
        const { start, end } = monthRangeFor(month);
        const monthTxs = transactions.filter((t) => t.date >= start && t.date < end);
        const income = monthTxs.filter((t) => t.type === 'ingreso').reduce((s, t) => s + Number(t.amount), 0);
        const expenses = monthTxs.filter((t) => t.type === 'gasto').reduce((s, t) => s + Math.abs(Number(t.amount)), 0);

        const categoryTotals = new Map<string, number>();
        for (const t of monthTxs.filter((t) => t.type === 'gasto')) {
            categoryTotals.set(t.category, (categoryTotals.get(t.category) ?? 0) + Math.abs(Number(t.amount)));
        }
        let topCategory: MonthTrend['topCategory'] = null;
        for (const [category, amount] of categoryTotals) {
            if (!topCategory || amount > topCategory.amount) topCategory = { category, amount };
        }

        return { month, income, expenses, topCategory };
    });

    return { trends, transactions };
}