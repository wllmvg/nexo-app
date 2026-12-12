'use client';

import { useEffect, useRef } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { createDebt, updateDebt, type ActionState } from '@/lib/actions/debts';
import { paidInstallments } from '@/lib/debts-utils';
import { formatCurrency } from '@/lib/format';
import type { Account, Profile } from '@/lib/database.types';
import type { DebtWithInstallments } from '@/lib/data/debts';
import { Modal } from '@/components/shared/Modal';

function SubmitButton({ label }: { label: string }) {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            className="btn-primary px-4 py-2.5 text-sm"
        >
            {pending ? 'Guardando…' : label}
        </button>
    );
}

export function DebtModal({
    debt,
    accounts,
    profile,
    onClose,
}: {
    debt: DebtWithInstallments | null;
    accounts: Account[];
    profile: Profile;
    onClose: () => void;
}) {
    const isEdit = !!debt;
    const [state, formAction] = useFormState<ActionState, FormData>(isEdit ? updateDebt : createDebt, null);
    const justSubmitted = useRef(false);
    const fmt = (n: number) => formatCurrency(n, profile);

    const paid = debt ? paidInstallments(debt.installments) : [];
    const hasPaid = paid.length > 0;
    const paidSum = paid.reduce((s, i) => s + i.amount, 0);
    const unpaidCount = debt ? debt.installments.length - paid.length : 0;
    const remainingTotal = debt ? Math.round((debt.total_amount - paidSum) * 100) / 100 : 0;

    useEffect(() => {
        if (justSubmitted.current && state === null) onClose();
        justSubmitted.current = false;
    }, [state, onClose]);

    return (
        <Modal onClose={onClose}>
            <h2 className="mb-4 font-display text-lg font-semibold">{isEdit ? 'Editar deuda' : 'Nueva deuda'}</h2>

            <form action={formAction} onSubmit={() => { justSubmitted.current = true; }} className="space-y-4">
                {debt && <input type="hidden" name="id" value={debt.id} />}

                <div>
                    <label className="mb-1 block text-xs font-semibold text-text-soft">Título</label>
                    <input
                        name="title"
                        type="text"
                        required
                        defaultValue={debt?.title}
                        placeholder="Ej: Préstamo carro"
                        className="input"
                    />
                </div>
                <div>
                    <label className="mb-1 block text-xs font-semibold text-text-soft">Descripción (opcional)</label>
                    <input
                        name="description"
                        type="text"
                        defaultValue={debt?.description}
                        className="input"
                    />
                </div>
                <div>
                    <label className="mb-1 block text-xs font-semibold text-text-soft">Acreedor</label>
                    <input
                        name="creditor"
                        type="text"
                        defaultValue={debt?.creditor}
                        placeholder="Persona, banco o empresa"
                        className="input"
                    />
                </div>

                {hasPaid && (
                    <div className="rounded-sm border border-dashed border-border bg-surface-alt p-3 text-xs text-text-soft">
                        Ya pagaste {paid.length} {paid.length === 1 ? 'cuota' : 'cuotas'} por {fmt(paidSum)} - esas quedan
                        exactamente como están, no se modifican. Lo que cambies aquí abajo solo regenera las cuotas que faltan.
                    </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">
                            {hasPaid ? 'Valor restante por pagar' : 'Valor total'}
                        </label>
                        <input
                            name="totalAmount"
                            type="number"
                            step="0.01"
                            min="0.01"
                            required
                            defaultValue={debt ? (hasPaid ? remainingTotal : debt.total_amount) : undefined}
                            placeholder="0"
                            className="input"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">
                            {hasPaid ? 'N.º de cuotas restantes' : 'N.º de cuotas'}
                        </label>
                        <input
                            name="installmentsCount"
                            type="number"
                            min="1"
                            required
                            defaultValue={debt ? (hasPaid ? Math.max(1, unpaidCount) : debt.installments.length) : 1}
                            className="input"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Fecha límite (opcional)</label>
                        <input
                            name="dueDate"
                            type="date"
                            defaultValue={debt?.due_date ?? ''}
                            className="input"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Cuenta de pago</label>
                        <select
                            name="accountId"
                            required
                            defaultValue={debt?.account_id ?? accounts[0]?.id ?? ''}
                            className="input"
                        >
                            {accounts.length === 0 && <option value="">Agrega una cuenta primero</option>}
                            {accounts.map((a) => (
                                <option key={a.id} value={a.id}>{a.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {state?.error && <p className="text-sm text-negative">{state.error}</p>}

                <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={onClose} className="px-3 py-2.5 text-sm font-semibold text-text-soft">
                        Cancelar
                    </button>
                    <SubmitButton label={isEdit ? 'Guardar cambios' : 'Crear deuda'} />
                </div>
            </form>
        </Modal>
    );
}