'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { TxType } from '@/lib/database.types';

export type ActionState = { error: string } | null;

function parseTagsInput(raw: string): string[] {
    return raw
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
}

export async function createTransaction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const type = String(formData.get('type') ?? 'gasto') as TxType;
    const accountId = String(formData.get('accountId') ?? '');
    const category = String(formData.get('category') ?? '');
    const subcategory = String(formData.get('subcategory') ?? '');
    const amountRaw = parseFloat(String(formData.get('amount') ?? '0')) || 0;
    const date = String(formData.get('date') ?? '');
    const time = String(formData.get('time') ?? '00:00');
    const description = String(formData.get('description') ?? '').trim();
    const tags = parseTagsInput(String(formData.get('tags') ?? ''));

    if (!accountId || !category || amountRaw <= 0 || !date) {
        return { error: 'Completa cuenta, categoría, monto y fecha.' };
    }

    // El monto se guarda con signo: negativo=gasto, positivo=ingreso — igual
    // convención que el prototipo. El saldo de la cuenta se actualiza SOLO por
    // el trigger de Postgres (apply_transaction_balance), no acá.
    const amount = type === 'gasto' ? -Math.abs(amountRaw) : Math.abs(amountRaw);

    const { error } = await supabase.from('transactions').insert({
        profile_id: user.id,
        account_id: accountId,
        type,
        category,
        subcategory,
        amount,
        date,
        time,
        description,
        tags,
    });
    if (error) return { error: error.message };

    revalidatePath('/transacciones');
    revalidatePath('/dashboard');
    revalidatePath('/cuentas');
    return null;
}

export async function updateTransaction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const id = String(formData.get('id') ?? '');
    const type = String(formData.get('type') ?? 'gasto') as TxType;
    const accountId = String(formData.get('accountId') ?? '');
    const category = String(formData.get('category') ?? '');
    const subcategory = String(formData.get('subcategory') ?? '');
    const amountRaw = parseFloat(String(formData.get('amount') ?? '0')) || 0;
    const date = String(formData.get('date') ?? '');
    const time = String(formData.get('time') ?? '00:00');
    const description = String(formData.get('description') ?? '').trim();
    const tags = parseTagsInput(String(formData.get('tags') ?? ''));

    if (!id || !accountId || !category || amountRaw <= 0 || !date) {
        return { error: 'Completa cuenta, categoría, monto y fecha.' };
    }

    const amount = type === 'gasto' ? -Math.abs(amountRaw) : Math.abs(amountRaw);

    // Si cambia de cuenta o de monto, el trigger de UPDATE en Postgres revierte
    // el efecto viejo (de la cuenta original) y aplica el nuevo — no hay que
    // hacer nada especial acá, un solo UPDATE basta.
    const { error } = await supabase
        .from('transactions')
        .update({ account_id: accountId, type, category, subcategory, amount, date, time, description, tags })
        .eq('id', id)
        .eq('profile_id', user.id);
    if (error) return { error: error.message };

    revalidatePath('/transacciones');
    revalidatePath('/dashboard');
    revalidatePath('/cuentas');
    return null;
}

export async function deleteTransaction(id: string): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const { error } = await supabase.from('transactions').delete().eq('id', id).eq('profile_id', user.id);
    if (error) return { error: error.message };

    revalidatePath('/transacciones');
    revalidatePath('/dashboard');
    revalidatePath('/cuentas');
    return {};
}