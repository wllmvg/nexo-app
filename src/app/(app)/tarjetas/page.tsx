import { createClient } from '@/lib/supabase/server';
import type { Account, Transaction } from '@/lib/database.types';

// Una tarjeta de crédito es simplemente una Account con type='credito',
// enriquecida con sus últimas transacciones para la vista de Tarjetas.
export type CardWithRecent = Account & {
    recentTransactions: Pick<Transaction, 'id' | 'category' | 'subcategory' | 'amount'>[];
};

export async function getCreditCards(profileId: string): Promise<CardWithRecent[]> {
    const supabase = createClient();

    const { data: accounts } = await supabase
        .from('accounts')
        .select('*')
        .eq('profile_id', profileId)
        .eq('type', 'credito')
        .order('created_at');

    const cards = accounts ?? [];
    if (cards.length === 0) return [];

    const { data: transactions } = await supabase
        .from('transactions')
        .select('id, account_id, category, subcategory, amount, date, time')
        .eq('profile_id', profileId)
        .in('account_id', cards.map((c) => c.id))
        .order('date', { ascending: false })
        .order('time', { ascending: false });

    return cards.map((card) => ({
        ...card,
        recentTransactions: (transactions ?? [])
            .filter((t) => t.account_id === card.id)
            .slice(0, 3)
            .map(({ id, category, subcategory, amount }) => ({ id, category, subcategory, amount })),
    }));
}