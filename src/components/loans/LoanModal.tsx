'use client';

import { useEffect, useRef } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { createLoan, updateLoan, type ActionState } from '@/lib/actions/loans';
import type { Account, Loan } from '@/lib/database.types';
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

export function LoanModal({ loan, accounts, fmt, onClose }: { loan: Loan | null; accounts: Account[]; fmt: (n: number) => string; onClose: () => void }) {
    const isEdit = !!loan;
    const [state, formAction] = useFormState<ActionState, FormData>(isEdit ? updateLoan : createLoan, null);
    const justSubmitted = useRef(false);

    useEffect(() => {
        if (justSubmitted.current && state === null) onClose();
        justSubmitted.current = false;
    }, [state, onClose]);

    return (
        <Modal onClose={onClose}>
            <h2 className="mb-4 font-display text-lg font-semibold">{isEdit ? 'Editar préstamo' : 'Nuevo préstamo'}</h2>

            <form action={formAction} onSubmit={() => { justSubmitted.current = true; }} className="space-y-4">
                {loan && <input type="hidden" name="id" value={loan.id} />}

                <div>
                    <label className="mb-1 block text-xs font-semibold text-text-soft">¿Quién te debe?</label>
                    <input
                        name="borrower"
                        type="text"
                        required
                        defaultValue={loan?.borrower}
                        placeholder="Ej: Juan"
                        className="input"
                    />
                </div>
                <div>
                    <label className="mb-1 block text-xs font-semibold text-text-soft">Descripción (opcional)</label>
                    <input
                        name="description"
                        type="text"
                        defaultValue={loan?.description}
                        className="input"
                    />
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Valor prestado</label>
                        <input
                            name="amount"
                            type="number"
                            step="0.01"
                            min="0.01"
                            required
                            defaultValue={loan?.amount}
                            placeholder="0"
                            className="input"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Fecha límite (opcional)</label>
                        <input
                            name="dueDate"
                            type="date"
                            defaultValue={loan?.due_date ?? ''}
                            className="input"
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="loan-account" className="mb-1 block text-xs font-semibold text-text-soft">¿De qué cuenta sale?</label>
                    <select id="loan-account" name="accountId" required={!isEdit} defaultValue={loan?.account_id ?? ''} className="input">
                        {!loan?.account_id && <option value="">{isEdit ? 'Sin cuenta (no descontar)' : 'Elige una cuenta'}</option>}
                        {accounts.filter((a) => a.type !== 'credito').map((a) => (
                            <option key={a.id} value={a.id}>{a.name} - {fmt(Number(a.balance))}</option>
                        ))}
                    </select>
                </div>

                {state?.error && <p className="text-sm text-negative">{state.error}</p>}

                <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={onClose} className="px-3 py-2.5 text-sm font-semibold text-text-soft">
                        Cancelar
                    </button>
                    <SubmitButton label={isEdit ? 'Guardar cambios' : 'Registrar préstamo'} />
                </div>
            </form>
        </Modal>
    );
}
