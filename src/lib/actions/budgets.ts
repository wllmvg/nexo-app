'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { BudgetPeriod } from '@/lib/database.types';

export type ActionState = { error: string } | null;

function revalidateBudgetPaths() {
    revalidatePath('/presupuestos');
    revalidatePath('/dashboard');
}

// "Crear" hace upsert por categoría — si ya existe un presupuesto para esa
// categoría, lo actualiza en vez de fallar (la tabla tiene un unique
// (profile_id, category), igual comportamiento que el prototipo).
export async function createBudget(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const category = String(formData.get('category') ?? '');
    const limit = parseFloat(String(formData.get('limit') ?? '0')) || 0;
    const period = String(formData.get('period') ?? 'mensual') as BudgetPeriod;

    if (!category || limit <= 0) return { error: 'Elige una categoría y un límite mayor a cero.' };

    const { error } = await supabase
        .from('budgets')
        .upsert({ profile_id: user.id, category, limit, period }, { onConflict: 'profile_id,category' });
    if (error) return { error: error.message };

    revalidateBudgetPaths();
    return null;
}

export async function updateBudget(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const id = String(formData.get('id') ?? '');
    const category = String(formData.get('category') ?? '');
    const limit = parseFloat(String(formData.get('limit') ?? '0')) || 0;
    const period = String(formData.get('period') ?? 'mensual') as BudgetPeriod;

    if (!id || !category || limit <= 0) return { error: 'Elige una categoría y un límite mayor a cero.' };

    const { error } = await supabase
        .from('budgets')
        .update({ category, limit, period })
        .eq('id', id)
        .eq('profile_id', user.id);
    if (error) return { error: error.message };

    revalidateBudgetPaths();
    return null;
}

export async function deleteBudget(id: string): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const { error } = await supabase.from('budgets').delete().eq('id', id).eq('profile_id', user.id);
    if (error) return { error: error.message };

    revalidateBudgetPaths();
    return {};
}