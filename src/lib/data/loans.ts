import { createClient } from '@/lib/supabase/server';
import type { Loan } from '@/lib/database.types';

export async function getLoans(profileId: string): Promise<Loan[]> {
    const supabase = createClient();
    const { data } = await supabase
        .from('loans')
        .select('*')
        .eq('profile_id', profileId)
        .order('created_at');
    return data ?? [];
}
