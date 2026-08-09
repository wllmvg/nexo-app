import { createClient } from '@/lib/supabase/server';
import type { IncomeSource } from '@/lib/database.types';

export async function getIncomeSources(profileId: string): Promise<IncomeSource[]> {
    const supabase = createClient();
    const { data } = await supabase
        .from('income_sources')
        .select('*')
        .eq('profile_id', profileId)
        .order('created_at');
    return data ?? [];
}