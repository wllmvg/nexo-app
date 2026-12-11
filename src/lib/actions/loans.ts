'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export type ActionState = { error: string } | null;

function revalidateLoanPaths() {
    revalidatePath('/deudas');
    revalidatePath('/prestamos');
    revalidatePath('/dashboard');
    revalidatePath('/cuentas');
    revalidatePath('/transacciones');
}

function todayISO(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export async function createLoan(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const borrower = String(formData.get('borrower') ?? '').trim();
    const description = String(formData.get('description') ?? '').trim();
    const amount = parseFloat(String(formData.get('amount') ?? '0')) || 0;
    const dueDate = String(formData.get('dueDate') ?? '') || null;

    if (!borrower || amount <= 0) {
        return { error: 'Completa quién te debe y el valor prestado.' };
    }

    const { error } = await supabase.from('loans').insert({
        profile_id: user.id,
        borrower,
        description,
        amount,
        due_date: dueDate,
        status: 'pendiente',
    });
    if (error) return { error: error.message };

    revalidateLoanPaths();
    return null;
}

export async function updateLoan(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const id = String(formData.get('id') ?? '');
    const borrower = String(formData.get('borrower') ?? '').trim();
    const description = String(formData.get('description') ?? '').trim();
    const amount = parseFloat(String(formData.get('amount') ?? '0')) || 0;
    const dueDate = String(formData.get('dueDate') ?? '') || null;

    if (!id || !borrower || amount <= 0) {
        return { error: 'Completa quién te debe y el valor prestado.' };
    }

    const { error } = await supabase
        .from('loans')
        .update({ borrower, description, amount, due_date: dueDate })
        .eq('id', id)
        .eq('profile_id', user.id);
    if (error) return { error: error.message };

    revalidateLoanPaths();
    return null;
}

export async function deleteLoan(id: string): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const { error } = await supabase.from('loans').delete().eq('id', id).eq('profile_id', user.id);
    if (error) return { error: error.message };

    revalidateLoanPaths();
    return {};
}

// Marca el préstamo como pagado y registra el INGRESO en la cuenta que la
// persona elija en ese momento (no hay cuenta fija, a diferencia de debts) —
// el saldo de la cuenta lo actualiza el trigger de Postgres, no este código.
export async function payLoan(id: string, accountId: string): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const { data: loan } = await supabase.from('loans').select('*').eq('id', id).eq('profile_id', user.id).single();
    if (!loan) return { error: 'Ese préstamo ya no existe.' };
    if (loan.status === 'pagado') return { error: 'Ese préstamo ya está pagado.' };

    const { data: account } = await supabase.from('accounts').select('id').eq('id', accountId).eq('profile_id', user.id).single();
    if (!account) return { error: 'Esa cuenta no es válida.' };

    const today = todayISO();

    const { error: txError } = await supabase.from('transactions').insert({
        profile_id: user.id,
        account_id: accountId,
        type: 'ingreso',
        category: 'Otro ingreso',
        subcategory: 'Otro',
        // Solo lo que falta: los abonos parciales (Alexa) ya tienen su propio ingreso.
        amount: Math.abs(Number(loan.amount) - Number(loan.paid_amount)),
        date: today,
        time: new Date().toTimeString().slice(0, 5),
        description: `Préstamo devuelto — ${loan.borrower}`,
        // El tag `loan:<id>` es lo único que conecta esta transacción con el
        // préstamo que la generó (no hay columna loan_id) — unpayLoan() lo
        // usa para encontrar exactamente esta transacción y deshacer el pago.
        tags: [`loan:${id}`],
    });
    if (txError) return { error: txError.message };

    const { error: updError } = await supabase
        .from('loans')
        .update({ status: 'pagado', paid_date: today, paid_amount: loan.amount })
        .eq('id', id)
        .eq('profile_id', user.id);
    if (updError) return { error: updError.message };

    revalidateLoanPaths();
    return {};
}

// Deshace el pago (te equivocaste de préstamo, de monto, etc.): borra el
// ingreso que se creó — el trigger de Postgres revierte el saldo de la
// cuenta solo — y vuelve a marcar el préstamo como pendiente.
export async function unpayLoan(id: string): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const { data: loan } = await supabase.from('loans').select('*').eq('id', id).eq('profile_id', user.id).single();
    if (!loan) return { error: 'Ese préstamo ya no existe.' };
    if (loan.status !== 'pagado') return { error: 'Ese préstamo no está pagado.' };

    // Todos los ingresos del préstamo: el pago final y los abonos parciales.
    const { data: txs } = await supabase
        .from('transactions')
        .select('id')
        .eq('profile_id', user.id)
        .contains('tags', [`loan:${id}`]);
    if (!txs?.length) return { error: 'No encontramos el ingreso de este préstamo para deshacer.' };

    const { error: txError } = await supabase.from('transactions').delete().in('id', txs.map((t) => t.id));
    if (txError) return { error: txError.message };

    const { error: updError } = await supabase
        .from('loans')
        .update({ status: 'pendiente', paid_date: null, paid_amount: 0 })
        .eq('id', id)
        .eq('profile_id', user.id);
    if (updError) return { error: updError.message };

    revalidateLoanPaths();
    return {};
}
