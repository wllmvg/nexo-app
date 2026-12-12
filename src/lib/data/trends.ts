import { createClient } from '@/lib/supabase/server';
import { TRANSFER_CATEGORY } from '@/lib/categories';
import type { Transaction } from '@/lib/database.types';
import { addMonths, currentPeriod, periodOf, periodRange } from '@/lib/period';

export type TrendsResult = {
    months: string[]; // YYYY-MM, del más antiguo al actual
    transactions: Pick<Transaction, 'date' | 'category' | 'amount'>[]; // solo gastos
};

export async function getTrendsData(profileId: string, startDay = 1): Promise<TrendsResult> {
    const supabase = createClient();
    const months = Array.from({ length: 6 }, (_, i) => addMonths(currentPeriod(startDay), i - 5));

    const { data } = await supabase
        .from('transactions')
        .select('date, category, amount')
        .eq('profile_id', profileId)
        .eq('type', 'gasto')
        .neq('category', TRANSFER_CATEGORY)
        .gte('date', periodRange(months[0]!, startDay).start);

    // La fecha se reemplaza por su período, que es por lo que agrupa la vista.
    return { months, transactions: (data ?? []).map((t) => ({ ...t, date: periodOf(t.date, startDay) })) };
}
