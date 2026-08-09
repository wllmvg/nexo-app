import { createClient } from '@/lib/supabase/server';
import type { Transaction, TxType } from '@/lib/database.types';

export type TransactionFilters = {
    type?: TxType;
    category?: string;
    accountId?: string;
};

export async function getTransactions(profileId: string, filters: TransactionFilters = {}): Promise<Transaction[]> {
    const supabase = createClient();
    let query = supabase
        .from('transactions')
        .select('*')
        .eq('profile_id', profileId)
        .order('date', { ascending: false })
        .order('time', { ascending: false });

    if (filters.type) query = query.eq('type', filters.type);
    if (filters.category) query = query.eq('category', filters.category);
    if (filters.accountId) query = query.eq('account_id', filters.accountId);

    const { data } = await query;
    return data ?? [];
}