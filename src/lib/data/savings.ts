import { createClient } from '@/lib/supabase/server';

export type MonthSavings = {
    month: string; // YYYY-MM
    income: number;
    expenses: number;
    net: number;
    savingsRate: number; // %, redondeado — 0 si no hubo ingresos ese mes
};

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

// Últimos 6 meses, más viejo primero — así el último elemento del arreglo
// es siempre "el mes actual" (útil para mostrarlo destacado en la vista).
export async function getSavingsData(profileId: string): Promise<MonthSavings[]> {
    const supabase = createClient();
    const months = Array.from({ length: 6 }, (_, i) => monthOffset(5 - i));
    const earliest = monthRangeFor(monthOffset(5)).start;

    const { data: txs } = await supabase
        .from('transactions')
        .select('type, amount, date')
        .eq('profile_id', profileId)
        .gte('date', earliest);

    const transactions = txs ?? [];

    return months.map((month) => {
        const { start, end } = monthRangeFor(month);
        const monthTxs = transactions.filter((t) => t.date >= start && t.date < end);
        const income = monthTxs.filter((t) => t.type === 'ingreso').reduce((s, t) => s + Number(t.amount), 0);
        const expenses = monthTxs.filter((t) => t.type === 'gasto').reduce((s, t) => s + Math.abs(Number(t.amount)), 0);
        const net = income - expenses;
        const savingsRate = income > 0 ? Math.round((net / income) * 100) : 0;
        return { month, income, expenses, net, savingsRate };
    });
}