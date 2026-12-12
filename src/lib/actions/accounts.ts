'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export type ActionState = { error: string } | null;

// Solo se envían si hay algo que guardar, para no exigir esas columnas en cuentas normales.
function cardTerms(formData: FormData) {
    const num = (k: string) => (formData.get(k) ? Number(formData.get(k)) : null);
    const terms = { monthly_rate: num('monthlyRate'), cut_day: num('cutDay'), pay_day: num('payDay') };
    return formData.has('hadTerms') || Object.values(terms).some((v) => v !== null) ? terms : {};
}

export async function createAccount(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const name = String(formData.get('name') ?? '').trim();
    const icon = String(formData.get('icon') ?? '💰');
    const type = String(formData.get('type') ?? 'debito') as 'debito' | 'credito';
    const color = String(formData.get('color') ?? '#8b9ef0');
    const initialBalanceRaw = parseFloat(String(formData.get('initialBalance') ?? '0')) || 0;
    const creditLimitRaw = formData.get('creditLimit');
    const creditLimit = creditLimitRaw ? parseFloat(String(creditLimitRaw)) : null;

    if (!name) return { error: 'Ponle un nombre a la cuenta.' };

    // Si es tarjeta de crédito, el "saldo inicial" que pone la persona es
    // "cuánto debes" — se guarda en negativo, igual que en el prototipo.
    const initialBalance = type === 'credito' ? -Math.abs(initialBalanceRaw) : initialBalanceRaw;

    const { error } = await supabase.from('accounts').insert({
        profile_id: user.id,
        name,
        icon,
        type,
        color,
        initial_balance: initialBalance,
        balance: initialBalance,
        credit_limit: type === 'credito' ? creditLimit : null,
        ...cardTerms(formData),
    });
    if (error) return { error: error.message };

    revalidatePath('/cuentas');
    revalidatePath('/tarjetas');
    revalidatePath('/dashboard');
    return null;
}

export async function updateAccount(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const id = String(formData.get('id') ?? '');
    const name = String(formData.get('name') ?? '').trim();
    const icon = String(formData.get('icon') ?? '💰');
    const color = String(formData.get('color') ?? '#8b9ef0');
    const creditLimitRaw = formData.get('creditLimit');
    const creditLimit = creditLimitRaw ? parseFloat(String(creditLimitRaw)) : null;

    if (!id || !name) return { error: 'Faltan datos.' };

    // A propósito NO se permite editar el saldo inicial/actual desde aquí —
    // el saldo vive del trigger de transacciones (ver 003_transaction_balance_
    // trigger.sql); editarlo a mano lo desincronizaría del historial real.
    const { error } = await supabase
        .from('accounts')
        .update({ name, icon, color, credit_limit: creditLimit, ...cardTerms(formData) })
        .eq('id', id)
        .eq('profile_id', user.id);
    if (error) return { error: error.message };

    revalidatePath('/cuentas');
    revalidatePath('/tarjetas');
    revalidatePath('/dashboard');
    return null;
}

export async function deleteAccount(id: string): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    // Ojo: esto borra en cascada las transacciones de esa cuenta (ver
    // "on delete cascade" en schema.sql) — es intencional, no un descuido.
    const { error } = await supabase.from('accounts').delete().eq('id', id).eq('profile_id', user.id);
    if (error) return { error: error.message };

    revalidatePath('/cuentas');
    revalidatePath('/tarjetas');
    revalidatePath('/dashboard');
    revalidatePath('/transacciones');
    return {};
}