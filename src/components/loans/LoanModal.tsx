'use client';

import { useEffect, useRef } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { createLoan, updateLoan, type ActionState } from '@/lib/actions/loans';
import type { Loan } from '@/lib/database.types';

function SubmitButton({ label }: { label: string }) {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            className="rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-surface disabled:opacity-60"
        >
            {pending ? 'Guardando…' : label}
        </button>
    );
}

export function LoanModal({ loan, onClose }: { loan: Loan | null; onClose: () => void }) {
    const isEdit = !!loan;
    const [state, formAction] = useFormState<ActionState, FormData>(isEdit ? updateLoan : createLoan, null);
    const justSubmitted = useRef(false);

    useEffect(() => {
        if (justSubmitted.current && state === null) onClose();
        justSubmitted.current = false;
    }, [state, onClose]);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4 animate-fade-in">
            <div className="my-8 w-full max-w-sm rounded bg-surface border border-border p-6 animate-scale-in">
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
                            className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Descripción (opcional)</label>
                        <input
                            name="description"
                            type="text"
                            defaultValue={loan?.description}
                            className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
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
                                className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-text-soft">Fecha límite (opcional)</label>
                            <input
                                name="dueDate"
                                type="date"
                                defaultValue={loan?.due_date ?? ''}
                                className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                            />
                        </div>
                    </div>

                    {state?.error && <p className="text-sm text-negative">{state.error}</p>}

                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={onClose} className="px-3 py-2.5 text-sm font-semibold text-text-soft">
                            Cancelar
                        </button>
                        <SubmitButton label={isEdit ? 'Guardar cambios' : 'Registrar préstamo'} />
                    </div>
                </form>
            </div>
        </div>
    );
}
