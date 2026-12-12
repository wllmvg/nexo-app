'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export type ActionState = { error: string } | null;

function revalidateDebtPaths() {
    revalidatePath('/deudas');
    revalidatePath('/dashboard');
    revalidatePath('/cuentas');
    revalidatePath('/transacciones');
}

function addMonths(dateStr: string, months: number): string {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y ?? 1970, (m ?? 1) - 1 + months, d ?? 1);
    return dt.toISOString().slice(0, 10);
}
function todayISO(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export async function createDebt(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const title = String(formData.get('title') ?? '').trim();
    const description = String(formData.get('description') ?? '').trim();
    const creditor = String(formData.get('creditor') ?? '').trim();
    const totalAmount = parseFloat(String(formData.get('totalAmount') ?? '0')) || 0;
    const count = Math.max(1, parseInt(String(formData.get('installmentsCount') ?? '1'), 10) || 1);
    const dueDate = String(formData.get('dueDate') ?? '') || null;
    const accountId = String(formData.get('accountId') ?? '');

    if (!title || totalAmount <= 0 || !accountId) {
        return { error: 'Completa título, valor total y cuenta de pago.' };
    }

    const { data: debt, error: debtError } = await supabase
        .from('debts')
        .insert({
            profile_id: user.id,
            title,
            description,
            creditor,
            total_amount: totalAmount,
            due_date: dueDate,
            account_id: accountId,
            status: 'pendiente',
        })
        .select()
        .single();
    if (debtError || !debt) return { error: debtError?.message ?? 'No se pudo crear la deuda.' };

    const perInstallment = Math.round((totalAmount / count) * 100) / 100;
    const today = todayISO();
    const installments = Array.from({ length: count }, (_, i) => ({
        debt_id: debt.id,
        number: i + 1,
        due_date: addMonths(today, i + 1),
        amount: perInstallment,
        paid: false,
    }));

    const { error: instError } = await supabase.from('debt_installments').insert(installments);
    if (instError) return { error: instError.message };

    revalidateDebtPaths();
    return null;
}

export async function updateDebt(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const id = String(formData.get('id') ?? '');
    const title = String(formData.get('title') ?? '').trim();
    const description = String(formData.get('description') ?? '').trim();
    const creditor = String(formData.get('creditor') ?? '').trim();
    // Cuando ya hay cuotas pagadas, estos dos campos representan lo que FALTA
    // (ver DebtModal) - cuando no hay ninguna pagada, representan el total.
    // La misma lógica de abajo sirve para ambos casos sin bifurcar.
    const amountInput = parseFloat(String(formData.get('totalAmount') ?? '0')) || 0;
    const countInput = Math.max(1, parseInt(String(formData.get('installmentsCount') ?? '1'), 10) || 1);
    const dueDate = String(formData.get('dueDate') ?? '') || null;
    const accountId = String(formData.get('accountId') ?? '');

    if (!id || !title || amountInput <= 0 || !accountId) {
        return { error: 'Completa título, valor y cuenta de pago.' };
    }

    const { data: existingInstallments, error: fetchError } = await supabase
        .from('debt_installments')
        .select('*')
        .eq('debt_id', id)
        .order('number');
    if (fetchError) return { error: fetchError.message };

    const paid = (existingInstallments ?? []).filter((i) => i.paid);
    const paidSum = paid.reduce((s, i) => s + Number(i.amount), 0);
    const unpaidIds = (existingInstallments ?? []).filter((i) => !i.paid).map((i) => i.id);

    // Las cuotas ya pagadas NUNCA se tocan - solo se borran y regeneran las
    // que faltan, con el nuevo monto/cantidad que haya puesto la persona.
    if (unpaidIds.length > 0) {
        const { error: delError } = await supabase.from('debt_installments').delete().in('id', unpaidIds);
        if (delError) return { error: delError.message };
    }

    const perInstallment = Math.round((amountInput / countInput) * 100) / 100;
    const today = todayISO();
    const newInstallments = Array.from({ length: countInput }, (_, i) => ({
        debt_id: id,
        number: paid.length + i + 1,
        due_date: addMonths(today, i + 1),
        amount: perInstallment,
        paid: false,
    }));
    const { error: insError } = await supabase.from('debt_installments').insert(newInstallments);
    if (insError) return { error: insError.message };

    const newTotal = Math.round((paidSum + amountInput) * 100) / 100;
    const status = paid.length === 0 ? 'pendiente' : 'pagando';
    const { error: updError } = await supabase
        .from('debts')
        .update({ title, description, creditor, due_date: dueDate, account_id: accountId, total_amount: newTotal, status })
        .eq('id', id)
        .eq('profile_id', user.id);
    if (updError) return { error: updError.message };

    revalidateDebtPaths();
    return null;
}

export async function deleteDebt(id: string): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const { error } = await supabase.from('debts').delete().eq('id', id).eq('profile_id', user.id);
    if (error) return { error: error.message };

    revalidateDebtPaths();
    return {};
}

// Marca una cuota como pagada y crea la transacción real correspondiente -
// el saldo de la cuenta lo actualiza el trigger de Postgres, no este código.
export async function payInstallment(debtId: string, installmentId: string): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const { data: debt } = await supabase.from('debts').select('*').eq('id', debtId).eq('profile_id', user.id).single();
    if (!debt) return { error: 'Esa deuda ya no existe.' };
    if (!debt.account_id) return { error: 'Esta deuda no tiene una cuenta de pago configurada. Edítala primero.' };

    const { data: installment } = await supabase.from('debt_installments').select('*').eq('id', installmentId).single();
    if (!installment) return { error: 'Esa cuota ya no existe.' };

    const today = todayISO();

    const { error: instError } = await supabase
        .from('debt_installments')
        .update({ paid: true, paid_date: today })
        .eq('id', installmentId);
    if (instError) return { error: instError.message };

    const { error: txError } = await supabase.from('transactions').insert({
        profile_id: user.id,
        account_id: debt.account_id,
        type: 'gasto',
        category: 'Deudas',
        subcategory: 'Cuota',
        amount: -Number(installment.amount),
        date: today,
        time: new Date().toTimeString().slice(0, 5),
        description: `Cuota ${installment.number} - ${debt.title}`,
        // El tag `debt-installment:<id>` conecta esta transacción con la
        // cuota que la generó (no hay columna) - unpayInstallment() lo usa
        // para encontrar exactamente esta transacción y deshacer el pago.
        tags: [`debt-installment:${installmentId}`],
    });
    if (txError) return { error: txError.message };

    const { data: allInstallments } = await supabase.from('debt_installments').select('paid').eq('debt_id', debtId);
    const allPaid = (allInstallments ?? []).every((i) => i.paid);
    const { error: statusError } = await supabase
        .from('debts')
        .update({ status: allPaid ? 'pagada' : 'pagando' })
        .eq('id', debtId);
    if (statusError) return { error: statusError.message };

    revalidateDebtPaths();
    return {};
}

// Deshace el pago de una cuota (te equivocaste de factura, etc.): borra la
// transacción que se creó - el trigger de Postgres revierte el saldo de la
// cuenta solo - y vuelve a marcar la cuota como no pagada.
export async function unpayInstallment(debtId: string, installmentId: string): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const { data: debt } = await supabase.from('debts').select('id').eq('id', debtId).eq('profile_id', user.id).single();
    if (!debt) return { error: 'Esa deuda ya no existe.' };

    const { data: installment } = await supabase.from('debt_installments').select('*').eq('id', installmentId).single();
    if (!installment) return { error: 'Esa cuota ya no existe.' };
    if (!installment.paid) return { error: 'Esa cuota no está pagada.' };

    const { data: lastTx } = await supabase
        .from('transactions')
        .select('id')
        .eq('profile_id', user.id)
        .contains('tags', [`debt-installment:${installmentId}`])
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
    if (!lastTx) return { error: 'No encontramos el gasto de esta cuota para deshacer.' };

    const { error: txError } = await supabase.from('transactions').delete().eq('id', lastTx.id);
    if (txError) return { error: txError.message };

    const { error: instError } = await supabase
        .from('debt_installments')
        .update({ paid: false, paid_date: null })
        .eq('id', installmentId);
    if (instError) return { error: instError.message };

    const { data: allInstallments } = await supabase.from('debt_installments').select('paid').eq('debt_id', debtId);
    const anyPaid = (allInstallments ?? []).some((i) => i.paid);
    const { error: statusError } = await supabase
        .from('debts')
        .update({ status: anyPaid ? 'pagando' : 'pendiente' })
        .eq('id', debtId);
    if (statusError) return { error: statusError.message };

    revalidateDebtPaths();
    return {};
}