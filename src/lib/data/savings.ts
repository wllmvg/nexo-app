import { createClient } from '@/lib/supabase/server';
import { TRANSFER_CATEGORY } from '@/lib/categories';
import { addMonths, currentPeriod, periodRange } from '@/lib/period';

export type MonthSavings = {
    month: string; // YYYY-MM
    income: number;
    expenses: number;
    net: number;
    savingsRate: number; // %, redondeado - 0 si no hubo ingresos ese mes
};

// Últimos 6 meses, más viejo primero - así el último elemento del arreglo
// es siempre "el mes actual" (útil para mostrarlo destacado en la vista).
export async function getSavingsData(profileId: string, startDay = 1): Promise<MonthSavings[]> {
    const supabase = createClient();
    const months = Array.from({ length: 6 }, (_, i) => addMonths(currentPeriod(startDay), i - 5));
    const earliest = periodRange(months[0]!, startDay).start;

    const { data: txs } = await supabase
        .from('transactions')
        .select('type, amount, date')
        .eq('profile_id', profileId)
        .neq('category', TRANSFER_CATEGORY)
        .gte('date', earliest);

    const transactions = txs ?? [];

    return months.map((month) => {
        const { start, end } = periodRange(month, startDay);
        const monthTxs = transactions.filter((t) => t.date >= start && t.date < end);
        const income = monthTxs.filter((t) => t.type === 'ingreso').reduce((s, t) => s + Number(t.amount), 0);
        const expenses = monthTxs.filter((t) => t.type === 'gasto').reduce((s, t) => s + Math.abs(Number(t.amount)), 0);
        const net = income - expenses;
        const savingsRate = income > 0 ? Math.round((net / income) * 100) : 0;
        return { month, income, expenses, net, savingsRate };
    });
}