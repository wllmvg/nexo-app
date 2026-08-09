'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { createBudget, updateBudget, type ActionState } from '@/lib/actions/budgets';
import { EXPENSE_CATEGORIES } from '@/lib/categories';
import type { Budget, BudgetPeriod } from '@/lib/database.types';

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

const EXPENSE_CATEGORY_KEYS = Object.keys(EXPENSE_CATEGORIES);

export function BudgetModal({ budget, onClose }: { budget: Budget | null; onClose: () => void }) {
    const isEdit = !!budget;
    const [state, formAction] = useFormState<ActionState, FormData>(isEdit ? updateBudget : createBudget, null);
    const justSubmitted = useRef(false);
    const [period, setPeriod] = useState<BudgetPeriod>(budget?.period ?? 'mensual');

    useEffect(() => {
        if (justSubmitted.current && state === null) onClose();
        justSubmitted.current = false;
    }, [state, onClose]);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
            <div className="my-8 w-full max-w-sm rounded bg-surface border border-border p-6">
                <h2 className="mb-4 font-display text-lg font-semibold">
                    {isEdit ? 'Editar presupuesto' : 'Nuevo presupuesto'}
                </h2>

                <form action={formAction} onSubmit={() => { justSubmitted.current = true; }} className="space-y-4">
                    {budget && <input type="hidden" name="id" value={budget.id} />}
                    <input type="hidden" name="period" value={period} />

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Categoría</label>
                        <select
                            name="category"
                            required
                            defaultValue={budget?.category ?? EXPENSE_CATEGORY_KEYS[0]}
                            className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                        >
                            {EXPENSE_CATEGORY_KEYS.map((c) => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">¿Cómo lo quieres cuadrar?</label>
                        <div className="flex gap-2 rounded-sm bg-surface-alt p-1">
                            <button
                                type="button"
                                onClick={() => setPeriod('mensual')}
                                className={`flex-1 rounded-sm py-2 text-sm font-semibold ${period === 'mensual' ? 'bg-primary text-surface' : 'text-text-soft'}`}
                            >
                                Mensual
                            </button>
                            <button
                                type="button"
                                onClick={() => setPeriod('semanal')}
                                className={`flex-1 rounded-sm py-2 text-sm font-semibold ${period === 'semanal' ? 'bg-primary text-surface' : 'text-text-soft'}`}
                            >
                                Semanal
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">
                            {period === 'semanal' ? 'Límite semanal' : 'Límite mensual'}
                        </label>
                        <input
                            name="limit"
                            type="number"
                            step="0.01"
                            min="0.01"
                            required
                            defaultValue={budget?.limit}
                            placeholder="0.00"
                            className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                        />
                    </div>

                    {state?.error && <p className="text-sm text-negative">{state.error}</p>}

                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={onClose} className="px-3 py-2.5 text-sm font-semibold text-text-soft">
                            Cancelar
                        </button>
                        <SubmitButton label={isEdit ? 'Guardar cambios' : 'Guardar'} />
                    </div>
                </form>
            </div>
        </div>
    );
}