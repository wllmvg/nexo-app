'use server';

import { isInternalTag } from '@/lib/transactions-utils';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { TRANSFER_CATEGORY } from '@/lib/categories';
import type { TxType } from '@/lib/database.types';

export type ActionState = { error: string } | null;

function parseTagsInput(raw: string): string[] {
    return raw
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
}

// Las cuotas (solo compras con tarjeta) viajan como etiqueta `cuotas:N`.
function tagsFrom(formData: FormData): string[] {
    const tags = parseTagsInput(String(formData.get('tags') ?? '')).filter((t) => !t.startsWith('cuotas:') && !isInternalTag(t));
    const n = Math.min(48, Math.floor(Number(formData.get('installments') ?? 1)));
    return n > 1 ? [...tags, `cuotas:${n}`] : tags;
}

function revalidateTxPaths() {
    revalidatePath('/transacciones');
    revalidatePath('/dashboard');
    revalidatePath('/cuentas');
    revalidatePath('/ahorro');
    revalidatePath('/presupuestos');
    revalidatePath('/tarjetas');
}

// Un apartado solo puede usarse para pagar algo de la MISMA cuenta de la que
// salió el dinero al apartarlo - si no, "Tienes" quedaría descuadrado.
async function validateEnvelope(envelopeId: string, accountId: string, profileId: string): Promise<string | null> {
    const supabase = createClient();
    const { data: envelope } = await supabase
        .from('envelopes')
        .select('id, account_id')
        .eq('id', envelopeId)
        .eq('profile_id', profileId)
        .maybeSingle();
    if (!envelope) return 'Ese ahorro o plata separada ya no existe.';
    if (envelope.account_id !== accountId) return 'Ese ahorro o plata separada no es de la cuenta elegida.';
    return null;
}

const CARD_INCOME = 'Una tarjeta no recibe ingresos. Para pagarla usa Transferencia.';

async function isCard(accountId: string, userId: string): Promise<boolean> {
    const { data } = await createClient().from('accounts').select('type').eq('id', accountId).eq('profile_id', userId).single();
    return data?.type === 'credito';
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
    const tags = tagsFrom(formData);
    // Solo los gastos pueden salir de un apartado - un ingreso no "gasta" nada.
    const envelopeId = type === 'gasto' ? (String(formData.get('envelopeId') ?? '').trim() || null) : null;

    if (!accountId || !category || amountRaw <= 0 || !date) {
        return { error: 'Completa cuenta, categoría, monto y fecha.' };
    }
    if (envelopeId) {
        const envelopeError = await validateEnvelope(envelopeId, accountId, user.id);
        if (envelopeError) return { error: envelopeError };
    }

    if (type === 'ingreso' && await isCard(accountId, user.id)) return { error: CARD_INCOME };

    // El monto se guarda con signo: negativo=gasto, positivo=ingreso - igual
    // convención que el prototipo. El saldo de la cuenta se actualiza SOLO por
    // el trigger de Postgres (apply_transaction_balance) - y si va ligado a un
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
    const tags = tagsFrom(formData);
    const envelopeId = type === 'gasto' ? (String(formData.get('envelopeId') ?? '').trim() || null) : null;

    if (!id || !accountId || !category || amountRaw <= 0 || !date) {
        return { error: 'Completa cuenta, categoría, monto y fecha.' };
    }
    if (envelopeId) {
        const envelopeError = await validateEnvelope(envelopeId, accountId, user.id);
        if (envelopeError) return { error: envelopeError };
    }

    const amount = type === 'gasto' ? -Math.abs(amountRaw) : Math.abs(amountRaw);

    const { data: before } = await supabase.from('transactions').select('account_id, tags').eq('id', id).eq('profile_id', user.id).single();
    if (!before) return { error: 'Ese movimiento ya no existe.' };
    if (type === 'ingreso' && before.account_id !== accountId && await isCard(accountId, user.id)) return { error: CARD_INCOME };

    // Si cambia de cuenta, de monto o de apartado, los triggers de UPDATE en
    // Postgres revierten el efecto viejo y aplican el nuevo - no hay que hacer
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
            // Las internas no viajan en el formulario: se conservan las que ya tenía.
            tags: [...tags, ...(before.tags ?? []).filter(isInternalTag)],
            envelope_id: envelopeId,
        })
        .eq('id', id)
        .eq('profile_id', user.id);
    if (error) return { error: error.message };

    revalidateTxPaths();
    return null;
}

// Mover plata entre dos cuentas propias - dos transacciones (gasto en el
// origen, ingreso en el destino) para que apply_transaction_balance() ajuste
// ambos saldos sola, igual que cualquier otro movimiento. Categoría
// TRANSFER_CATEGORY marca ambas patas para poder excluirlas de los totales
// de ingresos/gastos del período (ver getMonthTotals, getReportData,
// getTrendsData) - mover plata entre tus propias cuentas no es ni ingreso ni
// gasto real, y contarlo como ambos infla las dos cifras sin motivo.
export async function transferBetweenAccounts(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const fromAccountId = String(formData.get('fromAccountId') ?? '');
    const toAccountId = String(formData.get('toAccountId') ?? '');
    const amountRaw = parseFloat(String(formData.get('amount') ?? '0')) || 0;
    const date = String(formData.get('date') ?? '');

    if (!fromAccountId || !toAccountId || amountRaw <= 0 || !date) {
        return { error: 'Completa cuenta de origen, destino, monto y fecha.' };
    }
    if (fromAccountId === toAccountId) return { error: 'Elige dos cuentas distintas.' };

    const { data: accounts } = await supabase
        .from('accounts')
        .select('id, name')
        .eq('profile_id', user.id)
        .in('id', [fromAccountId, toAccountId]);
    const from = accounts?.find((a) => a.id === fromAccountId);
    const to = accounts?.find((a) => a.id === toAccountId);
    if (!from || !to) return { error: 'Elige cuentas tuyas.' };

    const time = new Date().toTimeString().slice(0, 5);
    const { error } = await supabase.from('transactions').insert([
        {
            profile_id: user.id, account_id: fromAccountId, type: 'gasto', category: TRANSFER_CATEGORY,
            subcategory: '', amount: -amountRaw, date, time, description: `Transferencia a ${to.name}`, tags: ['transferencia'],
        },
        {
            profile_id: user.id, account_id: toAccountId, type: 'ingreso', category: TRANSFER_CATEGORY,
            subcategory: '', amount: amountRaw, date, time, description: `Transferencia desde ${from.name}`, tags: ['transferencia'],
        },
    ]);
    if (error) return { error: error.message };

    revalidateTxPaths();
    revalidatePath('/reportes');
    revalidatePath('/tendencias');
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