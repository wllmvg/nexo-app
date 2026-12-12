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

    const { data: current } = await supabase.from('loans').select('status, paid_amount').eq('id', id).eq('profile_id', user.id).single();
    if (current && current.status !== 'pagado' && current.paid_amount > 0 && amount <= current.paid_amount) {
        return { error: 'El valor debe ser mayor a lo que ya te abonaron.' };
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

// Registra un abono (o el pago completo) como INGRESO en la cuenta que elija
// la persona - el saldo de la cuenta lo actualiza el trigger de Postgres.
export async function payLoan(id: string, accountId: string, amount: number): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const { data: loan } = await supabase.from('loans').select('*').eq('id', id).eq('profile_id', user.id).single();
    if (!loan) return { error: 'Ese préstamo ya no existe.' };
    if (loan.status === 'pagado') return { error: 'Ese préstamo ya está pagado.' };

    const { data: account } = await supabase.from('accounts').select('id').eq('id', accountId).eq('profile_id', user.id).single();
    if (!account) return { error: 'Esa cuenta no es válida.' };

    // En centavos, para que 0.1 + 0.2 no deje un préstamo "casi" pagado.
    const cents = (n: number) => Math.round(Number(n) * 100);
    const value = cents(amount);
    const pending = cents(loan.amount) - cents(loan.paid_amount);
    if (!(value > 0)) return { error: 'Escribe cuánto te pagó.' };
    if (value > pending) return { error: 'Ese valor es mayor a lo que falta por pagar.' };

    const today = todayISO();
    const full = value === pending;

    // El préstamo primero, y solo si nadie más abonó entretanto (evita contar dos veces).
    const { data: updated, error: updError } = await supabase
        .from('loans')
        .update({
            status: full ? 'pagado' : 'pendiente',
            paid_date: full ? today : null,
            paid_amount: (cents(loan.paid_amount) + value) / 100,
        })
        .eq('id', id)
        .eq('profile_id', user.id)
        .eq('paid_amount', loan.paid_amount)
        .select('id');
    if (updError) return { error: updError.message };
    if (!updated?.length) return { error: 'El préstamo cambió mientras tanto. Vuelve a intentarlo.' };

    const { error: txError } = await supabase.from('transactions').insert({
        profile_id: user.id,
        account_id: accountId,
        type: 'ingreso',
        category: 'Otro ingreso',
        subcategory: 'Otro',
        amount: value / 100,
        date: today,
        time: new Date().toTimeString().slice(0, 5),
        description: `${full ? 'Préstamo devuelto' : 'Abono a préstamo'} - ${loan.borrower}`,
        // El tag `loan:<id>` es lo único que conecta esta transacción con el
        // préstamo que la generó (no hay columna loan_id) - unpayLoan() lo
        // usa para encontrar exactamente esta transacción y deshacer el pago.
        tags: [`loan:${id}`],
    });
    if (txError) {
        await supabase
            .from('loans')
            .update({ status: loan.status, paid_date: loan.paid_date, paid_amount: loan.paid_amount })
            .eq('id', id)
            .eq('profile_id', user.id);
        return { error: txError.message };
    }

    revalidateLoanPaths();
    return {};
}

// Deshace los pagos (te equivocaste de préstamo, de monto, etc.): borra los
// ingresos que se crearon - el trigger de Postgres revierte el saldo de la
// cuenta solo - y vuelve a marcar el préstamo como pendiente.
export async function unpayLoan(id: string): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const { data: loan } = await supabase.from('loans').select('*').eq('id', id).eq('profile_id', user.id).single();
    if (!loan) return { error: 'Ese préstamo ya no existe.' };
    if (loan.status !== 'pagado' && !(Number(loan.paid_amount) > 0)) return { error: 'Ese préstamo no tiene pagos.' };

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
