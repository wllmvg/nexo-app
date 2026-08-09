'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { GoalMovementType } from '@/lib/database.types';

export type ActionState = { error: string } | null;

function todayISO(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function revalidateGoalPaths() {
    revalidatePath('/metas');
    revalidatePath('/dashboard');
}

export async function createGoal(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const name = String(formData.get('name') ?? '').trim();
    const target = parseFloat(String(formData.get('target') ?? '0')) || 0;
    const targetDate = String(formData.get('targetDate') ?? '').trim() || null;

    if (!name || target <= 0) return { error: 'Ponle un nombre y una meta mayor a cero.' };

    const { data: profile } = await supabase.from('profiles').select('household_id').eq('id', user.id).single();
    if (!profile) return { error: 'No se pudo determinar tu hogar.' };

    const { error } = await supabase.from('goals').insert({
        household_id: profile.household_id,
        name,
        target,
        target_date: targetDate,
    });
    if (error) return { error: error.message };

    revalidateGoalPaths();
    return null;
}

export async function updateGoal(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const id = String(formData.get('id') ?? '');
    const name = String(formData.get('name') ?? '').trim();
    const target = parseFloat(String(formData.get('target') ?? '0')) || 0;
    const targetDate = String(formData.get('targetDate') ?? '').trim() || null;

    if (!id || !name || target <= 0) return { error: 'Ponle un nombre y una meta mayor a cero.' };

    const { error } = await supabase
        .from('goals')
        .update({ name, target, target_date: targetDate })
        .eq('id', id);
    if (error) return { error: error.message };

    revalidateGoalPaths();
    return null;
}

export async function deleteGoal(id: string): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const { error } = await supabase.from('goals').delete().eq('id', id);
    if (error) return { error: error.message };

    revalidateGoalPaths();
    return {};
}

// Los aportes/retiros son un historial que solo crece (insert-only por
// diseño en el esquema: no hay política de update/delete sobre
// goal_contributions) — igual criterio que el prototipo, donde tampoco se
// podían editar movimientos individuales del historial de una meta.
export async function addContribution(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const goalId = String(formData.get('goalId') ?? '');
    const type = String(formData.get('type') ?? 'aporte') as GoalMovementType;
    const amount = parseFloat(String(formData.get('amount') ?? '0')) || 0;

    if (!goalId || amount <= 0) return { error: 'Ingresa un monto mayor a cero.' };

    if (type === 'retiro') {
        const { data: contributions } = await supabase
            .from('goal_contributions')
            .select('type, amount')
            .eq('goal_id', goalId);
        const total = (contributions ?? []).reduce(
            (s, c) => s + (c.type === 'aporte' ? Number(c.amount) : -Number(c.amount)),
            0
        );
        if (amount > total) return { error: 'No puedes retirar más de lo que hay ahorrado en la meta.' };
    }

    const { error } = await supabase.from('goal_contributions').insert({
        goal_id: goalId,
        profile_id: user.id,
        type,
        amount,
        date: todayISO(),
    });
    if (error) return { error: error.message };

    revalidateGoalPaths();
    return null;
}