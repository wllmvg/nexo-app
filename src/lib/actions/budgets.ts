'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { BudgetPeriod } from '@/lib/database.types';

export type ActionState = { error: string } | null;

function revalidateBudgetPaths() {
    revalidatePath('/presupuestos');
    revalidatePath('/dashboard');
    revalidatePath('/reportes');
}

export async function createBudget(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const name = String(formData.get('name') ?? '').trim();
    const category = String(formData.get('category') ?? '');
    const subcategory = String(formData.get('subcategory') ?? '').trim() || null;
    const limit = parseFloat(String(formData.get('limit') ?? '0')) || 0;
    const period = String(formData.get('period') ?? 'mensual') as BudgetPeriod;

    if (!name || !category || limit <= 0) {
        return { error: 'Ponle un nombre, elige una categoría y un límite mayor a cero.' };
    }

    // Ya NO se hace upsert por categoría - ahora puede haber varios
    // presupuestos bajo la misma categoría, cada uno con su propia
    // subcategoría (o sin ninguna, para cubrir toda la categoría).
    const { error } = await supabase
        .from('budgets')
        .insert({ profile_id: user.id, name, category, subcategory, limit, period });
    if (error) return { error: error.message };

    revalidateBudgetPaths();
    return null;
}

export async function updateBudget(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const id = String(formData.get('id') ?? '');
    const name = String(formData.get('name') ?? '').trim();
    const category = String(formData.get('category') ?? '');
    const subcategory = String(formData.get('subcategory') ?? '').trim() || null;
    const limit = parseFloat(String(formData.get('limit') ?? '0')) || 0;
    const period = String(formData.get('period') ?? 'mensual') as BudgetPeriod;

    if (!id || !name || !category || limit <= 0) {
        return { error: 'Ponle un nombre, elige una categoría y un límite mayor a cero.' };
    }

    const { error } = await supabase
        .from('budgets')
        .update({ name, category, subcategory, limit, period })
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