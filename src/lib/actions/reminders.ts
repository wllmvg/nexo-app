'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { reminderStatus, todayISO } from '@/lib/reminders-utils';
import type { ReminderFrequency } from '@/lib/database.types';

export type ActionState = { error: string } | null;

function revalidateReminderPaths() {
    revalidatePath('/deudas');
    revalidatePath('/dashboard');
    revalidatePath('/cuentas');
    revalidatePath('/transacciones');
}

// Traduce "individual"/"pareja" a la pareja de columnas profile_id/household_id
// que exige el esquema (exactamente una de las dos, nunca ambas ni ninguna).
async function resolveScopeIds(userId: string, scope: 'individual' | 'pareja') {
    if (scope === 'individual') {
        return { profileId: userId as string | null, householdId: null as string | null };
    }
    const supabase = createClient();
    const { data: profile } = await supabase.from('profiles').select('household_id').eq('id', userId).single();
    return { profileId: null as string | null, householdId: profile?.household_id ?? null };
}

export async function createReminder(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const name = String(formData.get('name') ?? '').trim();
    const amount = parseFloat(String(formData.get('amount') ?? '0')) || 0;
    const category = String(formData.get('category') ?? '');
    const frequency = String(formData.get('frequency') ?? 'mensual') as ReminderFrequency;
    const dueDayRaw = formData.get('dueDay');
    const dueDay = frequency === 'mensual' && dueDayRaw ? Math.min(31, Math.max(1, parseInt(String(dueDayRaw), 10) || 1)) : null;
    const dueDate = frequency === 'unica' ? String(formData.get('dueDate') ?? '') || todayISO() : null;
    const reminderDaysBefore = Math.max(0, parseInt(String(formData.get('reminderDaysBefore') ?? '7'), 10) || 0);
    const scope = String(formData.get('scope') ?? 'individual') as 'individual' | 'pareja';
    const accountId = String(formData.get('accountId') ?? '');

    if (!name || amount <= 0 || !accountId) return { error: 'Completa nombre, monto y cuenta.' };
    if (frequency === 'mensual' && !dueDay) return { error: 'Elige el día del mes en que se paga.' };

    // La cuenta configurada SIEMPRE debe ser tuya — nunca la de tu pareja, ni
    // aunque el alcance sea "en pareja": RLS no te deja escribir en cuentas
    // ajenas, y no debería, aunque estén vinculados.
    const { data: account } = await supabase.from('accounts').select('id').eq('id', accountId).eq('profile_id', user.id).maybeSingle();
    if (!account) return { error: 'Elige una cuenta tuya.' };

    const { profileId, householdId } = await resolveScopeIds(user.id, scope);
    if (scope === 'pareja' && !householdId) return { error: 'No se pudo determinar tu hogar.' };

    const { error } = await supabase.from('payment_reminders').insert({
        profile_id: profileId,
        household_id: householdId,
        name,
        amount,
        category,
        frequency,
        due_day: dueDay,
        due_date: dueDate,
        reminder_days_before: reminderDaysBefore,
        account_id: accountId,
        paid_periods: [],
        paid: false,
    });
    if (error) return { error: error.message };

    revalidateReminderPaths();
    return null;
}

export async function updateReminder(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const id = String(formData.get('id') ?? '');
    const name = String(formData.get('name') ?? '').trim();
    const amount = parseFloat(String(formData.get('amount') ?? '0')) || 0;
    const category = String(formData.get('category') ?? '');
    const frequency = String(formData.get('frequency') ?? 'mensual') as ReminderFrequency;
    const dueDayRaw = formData.get('dueDay');
    const dueDay = frequency === 'mensual' && dueDayRaw ? Math.min(31, Math.max(1, parseInt(String(dueDayRaw), 10) || 1)) : null;
    const dueDate = frequency === 'unica' ? String(formData.get('dueDate') ?? '') || todayISO() : null;
    const reminderDaysBefore = Math.max(0, parseInt(String(formData.get('reminderDaysBefore') ?? '7'), 10) || 0);
    const scope = String(formData.get('scope') ?? 'individual') as 'individual' | 'pareja';
    const accountId = String(formData.get('accountId') ?? '');

    if (!id || !name || amount <= 0 || !accountId) return { error: 'Completa nombre, monto y cuenta.' };
    if (frequency === 'mensual' && !dueDay) return { error: 'Elige el día del mes en que se paga.' };

    const { data: account } = await supabase.from('accounts').select('id').eq('id', accountId).eq('profile_id', user.id).maybeSingle();
    if (!account) return { error: 'Elige una cuenta tuya.' };

    const { profileId, householdId } = await resolveScopeIds(user.id, scope);
    if (scope === 'pareja' && !householdId) return { error: 'No se pudo determinar tu hogar.' };

    const { error } = await supabase
        .from('payment_reminders')
        .update({
            profile_id: profileId,
            household_id: householdId,
            name,
            amount,
            category,
            frequency,
            due_day: dueDay,
            due_date: dueDate,
            reminder_days_before: reminderDaysBefore,
            account_id: accountId,
        })
        .eq('id', id);
    if (error) return { error: error.message };

    revalidateReminderPaths();
    return null;
}

export async function deleteReminder(id: string): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const { error } = await supabase.from('payment_reminders').delete().eq('id', id);
    if (error) return { error: error.message };

    revalidateReminderPaths();
    return {};
}

// Marca el período actual como pagado y crea la transacción real — SIEMPRE
// desde una cuenta de quien está pagando en este momento (nunca la
// `account_id` guardada en el recordatorio, que podría ser de la pareja y
// RLS no dejaría escribir ahí de todos modos).
export async function payReminder(reminderId: string, accountId: string): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const { data: account } = await supabase.from('accounts').select('id').eq('id', accountId).eq('profile_id', user.id).maybeSingle();
    if (!account) return { error: 'Elige una cuenta tuya para pagar.' };

    const { data: reminder } = await supabase.from('payment_reminders').select('*').eq('id', reminderId).maybeSingle();
    if (!reminder) return { error: 'Ese pago recurrente ya no existe.' };

    const today = todayISO();
    const status = reminderStatus(reminder);

    if (reminder.frequency === 'mensual') {
        const period = status.iso.slice(0, 7);
        const newPeriods = Array.from(new Set([...(reminder.paid_periods ?? []), period]));
        const { error } = await supabase.from('payment_reminders').update({ paid_periods: newPeriods }).eq('id', reminderId);
        if (error) return { error: error.message };
    } else {
        const { error } = await supabase.from('payment_reminders').update({ paid: true, paid_date: today }).eq('id', reminderId);
        if (error) return { error: error.message };
    }

    const { error: txError } = await supabase.from('transactions').insert({
        profile_id: user.id,
        account_id: accountId,
        type: 'gasto',
        category: reminder.category,
        subcategory: '',
        amount: -Number(reminder.amount),
        date: today,
        time: new Date().toTimeString().slice(0, 5),
        description: reminder.name,
        tags: reminder.household_id ? ['recurrente', 'compartido'] : ['recurrente'],
    });
    if (txError) return { error: txError.message };

    revalidateReminderPaths();
    return {};
}