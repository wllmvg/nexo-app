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

    // La cuenta configurada SIEMPRE debe ser tuya - nunca la de tu pareja, ni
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

    const { data: updated, error } = await supabase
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
        .eq('id', id)
        .select()
        .single();
    if (error) return { error: error.message };

    // Si el período actual (o el pago único) ya estaba pagado, la transacción
    // que se creó al pagar quedó con el monto/categoría/nombre VIEJOS - sin
    // esto, cambiar el monto acá no se reflejaba en lo ya pagado ni en el
    // saldo de la cuenta. Solo toca TU transacción (ver tag reminder:<id> en
    // payReminder) - si fue tu pareja quien pagó, no hay nada que ajustar acá.
    if (reminderStatus(updated).paid) {
        const { data: lastTx } = await supabase
            .from('transactions')
            .select('id')
            .eq('profile_id', user.id)
            .contains('tags', [`reminder:${id}`])
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();
        if (lastTx) {
            await supabase
                .from('transactions')
                .update({ amount: -Math.abs(amount), category, description: name })
                .eq('id', lastTx.id);
        }
    }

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

// Marca el período actual como pagado y crea la transacción real - SIEMPRE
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
        // El tag `reminder:<id>` es lo único que conecta esta transacción con
        // el recordatorio que la generó (no hay una columna reminder_id) -
        // unpayReminder() lo usa para encontrar exactamente esta transacción
        // y poder deshacer el pago.
        tags: reminder.household_id ? ['recurrente', 'compartido', `reminder:${reminderId}`] : ['recurrente', `reminder:${reminderId}`],
    });
    if (txError) return { error: txError.message };

    revalidateReminderPaths();
    return {};
}

// Deshace el último pago que TÚ hiciste de este recordatorio (te equivocaste
// de factura, pagaste de más, etc.): borra la transacción que se creó - el
// trigger de Postgres revierte el saldo de la cuenta solo, es un reembolso
// real, no solo visual - y vuelve a marcar el período (o el pago único) como
// no pagado. Si tu pareja fue quien pagó, no vas a encontrar la transacción
// (vive en SU cuenta, RLS no te deja verla) - cada quien deshace lo suyo,
// igual criterio que payReminder.
export async function unpayReminder(reminderId: string): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const { data: reminder } = await supabase.from('payment_reminders').select('*').eq('id', reminderId).maybeSingle();
    if (!reminder) return { error: 'Ese pago recurrente ya no existe.' };

    const { data: lastTx } = await supabase
        .from('transactions')
        .select('id')
        .eq('profile_id', user.id)
        .contains('tags', [`reminder:${reminderId}`])
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
    if (!lastTx) return { error: 'No encontramos un pago tuyo de este recordatorio para deshacer.' };

    const { error: txError } = await supabase.from('transactions').delete().eq('id', lastTx.id);
    if (txError) return { error: txError.message };

    if (reminder.frequency === 'mensual') {
        const status = reminderStatus(reminder);
        const period = status.iso.slice(0, 7);
        const newPeriods = (reminder.paid_periods ?? []).filter((p: string) => p !== period);
        const { error } = await supabase.from('payment_reminders').update({ paid_periods: newPeriods }).eq('id', reminderId);
        if (error) return { error: error.message };
    } else {
        const { error } = await supabase.from('payment_reminders').update({ paid: false, paid_date: null }).eq('id', reminderId);
        if (error) return { error: error.message };
    }

    revalidateReminderPaths();
    return {};
}