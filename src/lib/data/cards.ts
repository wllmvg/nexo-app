import { createClient } from '@/lib/supabase/server';
import type { Account, Transaction } from '@/lib/database.types';

export type CardWithRecent = Account & { recentTransactions: Transaction[] };

// Vista "wallet" filtrada a cuentas type==='credito' — con los últimos 3
// movimientos de cada tarjeta para el resumen dentro de la tarjeta.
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

    const { data: txs } = await supabase
        .from('transactions')
        .select('*')
        .eq('profile_id', profileId)
        .in('account_id', cards.map((c) => c.id))
        .order('date', { ascending: false })
        .order('time', { ascending: false });

    return cards.map((c) => ({
        ...c,
        recentTransactions: (txs ?? []).filter((t) => t.account_id === c.id).slice(0, 3),
    }));
}