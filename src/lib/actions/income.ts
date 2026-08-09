'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { IncomeFrequency } from '@/lib/database.types';

export type ActionState = { error: string } | null;

function revalidateIncomePaths() {
    revalidatePath('/gastos-compartidos');
}

export async function createIncomeSource(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const name = String(formData.get('name') ?? '').trim();
    const amount = parseFloat(String(formData.get('amount') ?? '0')) || 0;
    const frequency = String(formData.get('frequency') ?? 'mensual') as IncomeFrequency;

    if (!name || amount <= 0) return { error: 'Ponle un nombre y un monto mayor a cero.' };

    const { error } = await supabase.from('income_sources').insert({ profile_id: user.id, name, amount, frequency });
    if (error) return { error: error.message };

    revalidateIncomePaths();
    return null;
}

export async function updateIncomeSource(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const id = String(formData.get('id') ?? '');
    const name = String(formData.get('name') ?? '').trim();
    const amount = parseFloat(String(formData.get('amount') ?? '0')) || 0;
    const frequency = String(formData.get('frequency') ?? 'mensual') as IncomeFrequency;

    if (!id || !name || amount <= 0) return { error: 'Ponle un nombre y un monto mayor a cero.' };

    const { error } = await supabase
        .from('income_sources')
        .update({ name, amount, frequency })
        .eq('id', id)
        .eq('profile_id', user.id);
    if (error) return { error: error.message };

    revalidateIncomePaths();
    return null;
}

export async function deleteIncomeSource(id: string): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const { error } = await supabase.from('income_sources').delete().eq('id', id).eq('profile_id', user.id);
    if (error) return { error: error.message };

    revalidateIncomePaths();
    return {};
}