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

function revalidateTxPaths() {
    revalidatePath('/transacciones');
    revalidatePath('/dashboard');
    revalidatePath('/cuentas');
    revalidatePath('/ahorro');
    revalidatePath('/presupuestos');
}

// Un apartado solo puede usarse para pagar algo de la MISMA cuenta de la que
// salió el dinero al apartarlo — si no, "Tienes" quedaría descuadrado.
async function validateEnvelope(envelopeId: string, accountId: string, profileId: string): Promise<string | null> {
    const supabase = createClient();
    const { data: envelope } = await supabase
        .from('envelopes')
        .select('id, account_id')
        .eq('id', envelopeId)
        .eq('profile_id', profileId)
        .maybeSingle();
    if (!envelope) return 'Ese apartado ya no existe.';
    if (envelope.account_id !== accountId) return 'Ese apartado no pertenece a la cuenta elegida.';
    return null;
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
    // Solo los gastos pueden salir de un apartado — un ingreso no "gasta" nada.
    const envelopeId = type === 'gasto' ? (String(formData.get('envelopeId') ?? '').trim() || null) : null;

    if (!accountId || !category || amountRaw <= 0 || !date) {
        return { error: 'Completa cuenta, categoría, monto y fecha.' };
    }
    if (envelopeId) {
        const envelopeError = await validateEnvelope(envelopeId, accountId, user.id);
        if (envelopeError) return { error: envelopeError };
    }

    // El monto se guarda con signo: negativo=gasto, positivo=ingreso — igual
    // convención que el prototipo. El saldo de la cuenta se actualiza SOLO por
    // el trigger de Postgres (apply_transaction_balance) — y si va ligado a un
    // apartado, ese trigger de apartados (apply_envelope_balance) lo descuenta
    // de ahí también, no acá.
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
        envelope_id: envelopeId,
    });
    if (error) return { error: error.message };

    revalidateTxPaths();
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
    const envelopeId = type === 'gasto' ? (String(formData.get('envelopeId') ?? '').trim() || null) : null;

    if (!id || !accountId || !category || amountRaw <= 0 || !date) {
        return { error: 'Completa cuenta, categoría, monto y fecha.' };
    }
    if (envelopeId) {
        const envelopeError = await validateEnvelope(envelopeId, accountId, user.id);
        if (envelopeError) return { error: envelopeError };
    }

    const amount = type === 'gasto' ? -Math.abs(amountRaw) : Math.abs(amountRaw);

    // Si cambia de cuenta, de monto o de apartado, los triggers de UPDATE en
    // Postgres revierten el efecto viejo y aplican el nuevo — no hay que hacer
    // nada especial acá, un solo UPDATE basta.
    const { error } = await supabase
        .from('transactions')
        .update({
            account_id: accountId,
            type,
            category,
            subcategory,
            amount,
            date,
            time,
            description,
            tags,
            envelope_id: envelopeId,
        })
        .eq('id', id)
        .eq('profile_id', user.id);
    if (error) return { error: error.message };

    revalidateTxPaths();
    return null;
}

export async function deleteTransaction(id: string): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const { error } = await supabase.from('transactions').delete().eq('id', id).eq('profile_id', user.id);
    if (error) return { error: error.message };

    revalidateTxPaths();
    return {};
}