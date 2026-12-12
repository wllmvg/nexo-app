'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { EnvelopeKind } from '@/lib/database.types';

export type ActionState = { error: string } | null;

function revalidateEnvelopePaths() {
    revalidatePath('/ahorro');
    revalidatePath('/presupuestos');
    revalidatePath('/dashboard');
    revalidatePath('/cuentas');
    revalidatePath('/transacciones');
}

// Cuánto de una cuenta sigue SIN apartar — el saldo real de la cuenta menos
// lo que ya está comprometido en apartados que salen de ella. Sirve de tope
// para no dejar apartar más plata de la que realmente hay disponible.
async function getAvailableInAccount(accountId: string, profileId: string): Promise<number> {
    const supabase = createClient();
    const { data: account } = await supabase
        .from('accounts')
        .select('balance')
        .eq('id', accountId)
        .eq('profile_id', profileId)
        .maybeSingle();
    if (!account) return 0;

    const { data: envelopes } = await supabase
        .from('envelopes')
        .select('balance')
        .eq('account_id', accountId)
        .eq('profile_id', profileId);
    const earmarked = (envelopes ?? []).reduce((s, e) => s + Number(e.balance), 0);

    return Number(account.balance) - earmarked;
}

export async function createEnvelope(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const name = String(formData.get('name') ?? '').trim();
    const kind = String(formData.get('kind') ?? 'ahorro') as EnvelopeKind;
    const accountId = String(formData.get('accountId') ?? '');
    const amount = parseFloat(String(formData.get('amount') ?? '0')) || 0;

    if (!name || !accountId) return { error: 'Ponle un nombre y elige una cuenta.' };
    if (amount < 0) return { error: 'El monto no puede ser negativo.' };

    const { data: account } = await supabase
        .from('accounts')
        .select('id')
        .eq('id', accountId)
        .eq('profile_id', user.id)
        .maybeSingle();
    if (!account) return { error: 'Elige una cuenta tuya.' };

    if (amount > 0) {
        const available = await getAvailableInAccount(accountId, user.id);
        if (amount > available) {
            return { error: `Esa cuenta solo tiene ${Math.max(0, available).toFixed(0)} libre (sin ahorrar ni separar).` };
        }
    }

    const { error } = await supabase.from('envelopes').insert({
        profile_id: user.id,
        account_id: accountId,
        name,
        kind,
        budget_id: null,
        balance: amount,
    });
    if (error) return { error: error.message };

    revalidateEnvelopePaths();
    return null;
}

export async function fundEnvelope(envelopeId: string, amount: number): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };
    if (amount <= 0) return { error: 'Ingresa un monto mayor a cero.' };

    const { data: envelope } = await supabase
        .from('envelopes')
        .select('*')
        .eq('id', envelopeId)
        .eq('profile_id', user.id)
        .maybeSingle();
    if (!envelope) return { error: 'Ese ahorro o plata separada ya no existe.' };

    const available = await getAvailableInAccount(envelope.account_id, user.id);
    if (amount > available) {
        return { error: `Esa cuenta solo tiene ${Math.max(0, available).toFixed(0)} libre (sin ahorrar ni separar).` };
    }

    const { error } = await supabase
        .from('envelopes')
        .update({ balance: Number(envelope.balance) + amount })
        .eq('id', envelopeId);
    if (error) return { error: error.message };

    revalidateEnvelopePaths();
    return {};
}

export async function withdrawFromEnvelope(envelopeId: string, amount: number): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };
    if (amount <= 0) return { error: 'Ingresa un monto mayor a cero.' };

    const { data: envelope } = await supabase
        .from('envelopes')
        .select('*')
        .eq('id', envelopeId)
        .eq('profile_id', user.id)
        .maybeSingle();
    if (!envelope) return { error: 'Ese ahorro o plata separada ya no existe.' };
    if (amount > Number(envelope.balance)) return { error: 'No puedes devolver más de lo que hay guardado.' };

    const { error } = await supabase
        .from('envelopes')
        .update({ balance: Number(envelope.balance) - amount })
        .eq('id', envelopeId);
    if (error) return { error: error.message };

    revalidateEnvelopePaths();
    return {};
}

export async function deleteEnvelope(id: string): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    // Al borrar el apartado, ese dinero vuelve solo a "Tienes" — no hace falta
    // ningún paso extra: "Tienes" se calcula restando los apartados que
    // EXISTEN, así que en cuanto este deja de existir, deja de restarse.
    const { error } = await supabase.from('envelopes').delete().eq('id', id).eq('profile_id', user.id);
    if (error) return { error: error.message };

    revalidateEnvelopePaths();
    return {};
}

// Crea (si no existe) o suma al apartado ligado a un presupuesto — usado
// desde el botón "Apartar" de cada tarjeta en Presupuestos.
export async function fundBudgetEnvelope(
    budgetId: string,
    amount: number,
    accountId?: string
): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };
    if (amount <= 0) return { error: 'Ingresa un monto mayor a cero.' };

    const { data: budget } = await supabase
        .from('budgets')
        .select('id, name')
        .eq('id', budgetId)
        .eq('profile_id', user.id)
        .maybeSingle();
    if (!budget) return { error: 'Ese presupuesto ya no existe.' };

    const { data: existing } = await supabase
        .from('envelopes')
        .select('*')
        .eq('budget_id', budgetId)
        .eq('profile_id', user.id)
        .maybeSingle();

    // Si ya existe el apartado, la cuenta queda fija a la que se usó la
    // primera vez — no se puede "mezclar" plata apartada de dos cuentas
    // distintas bajo el mismo apartado.
    const targetAccountId = existing ? existing.account_id : accountId;
    if (!targetAccountId) return { error: 'Elige una cuenta.' };

    const { data: account } = await supabase
        .from('accounts')
        .select('id')
        .eq('id', targetAccountId)
        .eq('profile_id', user.id)
        .maybeSingle();
    if (!account) return { error: 'Elige una cuenta tuya.' };

    const available = await getAvailableInAccount(targetAccountId, user.id);
    if (amount > available) {
        return { error: `Esa cuenta solo tiene ${Math.max(0, available).toFixed(0)} libre (sin ahorrar ni separar).` };
    }

    if (existing) {
        const { error } = await supabase
            .from('envelopes')
            .update({ balance: Number(existing.balance) + amount })
            .eq('id', existing.id);
        if (error) return { error: error.message };
    } else {
        const { error } = await supabase.from('envelopes').insert({
            profile_id: user.id,
            account_id: targetAccountId,
            name: budget.name,
            kind: 'presupuesto',
            budget_id: budgetId,
            balance: amount,
        });
        if (error) return { error: error.message };
    }

    revalidateEnvelopePaths();
    return {};
}