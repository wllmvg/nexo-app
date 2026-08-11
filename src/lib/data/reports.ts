import { createClient } from '@/lib/supabase/server';
import { TRANSFER_CATEGORY } from '@/lib/categories';

export type ReportData = {
    income: number;
    expenses: number;
    net: number;
    savingsRate: number; // %, redondeado
    byCategory: { category: string; amount: number; pct: number }[];
    byAccount: { accountId: string; accountName: string; accountIcon: string; amount: number; pct: number }[];
    budgets: { id: string; name: string; category: string; subcategory: string | null; limit: number; spent: number }[];
    paidInstallments: { debtTitle: string; number: number; amount: number; date: string }[];
};

// monthStr = "YYYY-MM" → primer y último día real de ese mes.
function monthRangeFor(monthStr: string) {
    const [y, m] = monthStr.split('-').map(Number);
    const start = new Date(y ?? 1970, (m ?? 1) - 1, 1);
    const end = new Date(y ?? 1970, m ?? 1, 1);
    return { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) };
}

export async function getReportData(profileId: string, monthStr: string): Promise<ReportData> {
    const supabase = createClient();
    const { start, end } = monthRangeFor(monthStr);

    const [{ data: txs }, { data: accounts }, { data: budgets }, { data: debts }] = await Promise.all([
        supabase.from('transactions').select('*').eq('profile_id', profileId).neq('category', TRANSFER_CATEGORY).gte('date', start).lt('date', end),
        supabase.from('accounts').select('id, name, icon').eq('profile_id', profileId),
        supabase.from('budgets').select('*').eq('profile_id', profileId).eq('period', 'mensual'),
        supabase.from('debts').select('id, title').eq('profile_id', profileId),
    ]);

    const transactions = txs ?? [];
    const income = transactions.filter((t) => t.type === 'ingreso').reduce((s, t) => s + Number(t.amount), 0);
    const expenses = transactions.filter((t) => t.type === 'gasto').reduce((s, t) => s + Math.abs(Number(t.amount)), 0);
    const net = income - expenses;
    const savingsRate = income > 0 ? Math.round((net / income) * 100) : 0;

    const expenseTxs = transactions.filter((t) => t.type === 'gasto');

    const categoryTotals = new Map<string, number>();
    for (const t of expenseTxs) {
        categoryTotals.set(t.category, (categoryTotals.get(t.category) ?? 0) + Math.abs(Number(t.amount)));
    }
    const byCategory = Array.from(categoryTotals.entries())
        .map(([category, amount]) => ({
            category,
            amount,
            pct: expenses > 0 ? Math.round((amount / expenses) * 100) : 0,
        }))
        .sort((a, b) => b.amount - a.amount);

    const accountTotals = new Map<string, number>();
    for (const t of expenseTxs) {
        accountTotals.set(t.account_id, (accountTotals.get(t.account_id) ?? 0) + Math.abs(Number(t.amount)));
    }
    const accountsById = new Map((accounts ?? []).map((a) => [a.id, a]));
    const byAccount = Array.from(accountTotals.entries())
        .map(([accountId, amount]) => {
            const acc = accountsById.get(accountId);
            return {
                accountId,
                accountName: acc?.name ?? 'Cuenta eliminada',
                accountIcon: acc?.icon ?? '💳',
                amount,
                pct: expenses > 0 ? Math.round((amount / expenses) * 100) : 0,
            };
        })
        .sort((a, b) => b.amount - a.amount);

    const budgetsWithSpent = (budgets ?? []).map((b) => {
        // Mismo criterio que en Presupuestos: si el presupuesto tiene
        // subcategoría, solo cuenta lo que coincida EXACTO con ella — no basta
        // con compartir la categoría (ver lib/data/budgets.ts).
        const spent = expenseTxs
            .filter((t) => t.category === b.category && (!b.subcategory || t.subcategory === b.subcategory))
            .reduce((s, t) => s + Math.abs(Number(t.amount)), 0);
        return { id: b.id, name: b.name, category: b.category, subcategory: b.subcategory, limit: Number(b.limit), spent };
    });

    // Cuotas de deuda pagadas dentro de este mes (por fecha de pago, no de
    // vencimiento) — solo tiene sentido para deudas propias.
    const debtIds = (debts ?? []).map((d) => d.id);
    let paidInstallments: ReportData['paidInstallments'] = [];
    if (debtIds.length > 0) {
        const { data: installments } = await supabase
            .from('debt_installments')
            .select('*')
            .in('debt_id', debtIds)
            .eq('paid', true)
            .gte('paid_date', start)
            .lt('paid_date', end);
        const debtsById = new Map((debts ?? []).map((d) => [d.id, d.title]));
        paidInstallments = (installments ?? []).map((i) => ({
            debtTitle: debtsById.get(i.debt_id) ?? 'Deuda eliminada',
            number: i.number,
            amount: Number(i.amount),
            date: i.paid_date ?? '',
        }));
    }

    return { income, expenses, net, savingsRate, byCategory, byAccount, budgets: budgetsWithSpent, paidInstallments };
}