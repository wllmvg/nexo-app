import { createClient } from '@/lib/supabase/server';
import type { Debt, DebtInstallment } from '@/lib/database.types';

export type DebtWithInstallments = Debt & { installments: DebtInstallment[] };

export async function getDebtsWithInstallments(profileId: string): Promise<DebtWithInstallments[]> {
    const supabase = createClient();
    const { data: debts } = await supabase
        .from('debts')
        .select('*')
        .eq('profile_id', profileId)
        .order('created_at');
    if (!debts || debts.length === 0) return [];

    const { data: installments } = await supabase
        .from('debt_installments')
        .select('*')
        .in('debt_id', debts.map((d) => d.id))
        .order('number');

    return debts.map((d) => ({
        ...d,
        installments: (installments ?? []).filter((i) => i.debt_id === d.id),
    }));
}