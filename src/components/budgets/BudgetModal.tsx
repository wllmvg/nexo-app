'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { createBudget, updateBudget, type ActionState } from '@/lib/actions/budgets';
import { useCategories } from '@/components/shared/PrefsProvider';
import type { Budget, BudgetPeriod } from '@/lib/database.types';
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

export function BudgetModal({ budget, onClose }: { budget: Budget | null; onClose: () => void }) {
    const isEdit = !!budget;
    const expenseCategories = useCategories('gasto', budget?.category);
    const EXPENSE_CATEGORY_KEYS = Object.keys(expenseCategories);
    const [state, formAction] = useFormState<ActionState, FormData>(isEdit ? updateBudget : createBudget, null);
    const justSubmitted = useRef(false);
    const [period, setPeriod] = useState<BudgetPeriod>(budget?.period ?? 'mensual');
    const [category, setCategory] = useState(budget?.category ?? EXPENSE_CATEGORY_KEYS[0] ?? '');
    const subcatOptions = expenseCategories[category] ?? [];
    const [subcategory, setSubcategory] = useState(budget?.subcategory ?? '');

    // Si cambia la categoría, la subcategoría anterior puede no existir en la
    // nueva lista - se resetea a "toda la categoría" en vez de dejar un valor
    // inválido seleccionado.
    useEffect(() => {
        if (subcategory && !subcatOptions.includes(subcategory)) setSubcategory('');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [category]);

    useEffect(() => {
        if (justSubmitted.current && state === null) onClose();
        justSubmitted.current = false;
    }, [state, onClose]);

    return (
        <Modal onClose={onClose}>
            <h2 className="mb-4 font-display text-lg font-semibold">
                {isEdit ? 'Editar presupuesto' : 'Nuevo presupuesto'}
            </h2>

            <form action={formAction} onSubmit={() => { justSubmitted.current = true; }} className="space-y-4">
                {budget && <input type="hidden" name="id" value={budget.id} />}
                <input type="hidden" name="period" value={period} />
                <input type="hidden" name="subcategory" value={subcategory} />

                <div>
                    <label className="mb-1 block text-xs font-semibold text-text-soft">Nombre del presupuesto</label>
                    <input
                        name="name"
                        type="text"
                        required
                        defaultValue={budget?.name}
                        placeholder="Ej: Mercado, Transporte U, Restaurantes..."
                        className="input"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-xs font-semibold text-text-soft">Categoría</label>
                    <select
                        name="category"
                        required
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="input"
                    >
                        {EXPENSE_CATEGORY_KEYS.map((c) => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                </div>

                {subcatOptions.length > 0 && (
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Subcategoría (opcional)</label>
                        <select
                            value={subcategory}
                            onChange={(e) => setSubcategory(e.target.value)}
                            className="input"
                        >
                            <option value="">Toda la categoría</option>
                            {subcatOptions.map((s) => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </select>
                        <p className="mt-1 text-[11px] text-text-soft">
                            Si eliges una subcategoría, solo se cuentan los gastos marcados con exactamente esa subcategoría - así
                            puedes tener un presupuesto de Transporte solo para bus, sin que un taxi ocasional se mezcle ahí.
                        </p>
                    </div>
                )}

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
                        placeholder="0"
                        className="input"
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
        </Modal>
    );
}