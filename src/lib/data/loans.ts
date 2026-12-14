import { createClient } from '@/lib/supabase/server';
import type { Loan } from '@/lib/database.types';
import { TRANSFER_CATEGORY } from '@/lib/categories';

export async function getLoans(profileId: string): Promise<Loan[]> {
    const supabase = createClient();
    const [{ data }, { data: moves }] = await Promise.all([
        supabase.from('loans').select('*').eq('profile_id', profileId).order('created_at'),
        supabase.from('transactions').select('account_id, tags').eq('profile_id', profileId).eq('category', TRANSFER_CATEGORY),
    ]);
    const from = new Map((moves ?? []).flatMap((t) => (t.tags ?? []).filter((g: string) => g.startsWith('loan-out:')).map((g: string) => [g.slice(9), t.account_id] as const)));
    return (data ?? []).map((l) => ({ ...l, account_id: from.get(l.id) ?? null }));
}
