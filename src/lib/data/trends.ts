import { createClient } from '@/lib/supabase/server';
import { TRANSFER_CATEGORY } from '@/lib/categories';
import type { Transaction } from '@/lib/database.types';

export type TrendsResult = {
    months: string[]; // YYYY-MM, del más antiguo al actual
    transactions: Pick<Transaction, 'date' | 'category' | 'amount'>[]; // solo gastos
};

export async function getTrendsData(profileId: string): Promise<TrendsResult> {
    const supabase = createClient();
    const now = new Date();
    // Siempre desde el día 1: restar meses a un día 31 repetía meses.
    const months = Array.from({ length: 6 }, (_, i) => {
        const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    });

    const { data } = await supabase
        .from('transactions')
        .select('date, category, amount')
        .eq('profile_id', profileId)
        .eq('type', 'gasto')
        .neq('category', TRANSFER_CATEGORY)
        .gte('date', `${months[0]}-01`);

    return { months, transactions: data ?? [] };
}
