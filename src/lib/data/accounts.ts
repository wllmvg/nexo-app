import { createClient } from '@/lib/supabase/server';
import type { Account } from '@/lib/database.types';

export async function getAccounts(profileId: string): Promise<Account[]> {
    const supabase = createClient();
    const { data } = await supabase
        .from('accounts')
        .select('*')
        .eq('profile_id', profileId)
        .order('created_at');
    return data ?? [];
}

export async function getAccountById(profileId: string, accountId: string): Promise<Account | null> {
    const supabase = createClient();
    const { data } = await supabase
        .from('accounts')
        .select('*')
        .eq('profile_id', profileId)
        .eq('id', accountId)
        .maybeSingle();
    return data;
}