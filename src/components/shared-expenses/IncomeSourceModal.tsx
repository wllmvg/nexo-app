'use client';

import { useEffect, useRef } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { createIncomeSource, updateIncomeSource, type ActionState } from '@/lib/actions/income';
import type { IncomeSource } from '@/lib/database.types';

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

export function IncomeSourceModal({ source, onClose }: { source: IncomeSource | null; onClose: () => void }) {
    const isEdit = !!source;
    const [state, formAction] = useFormState<ActionState, FormData>(
        isEdit ? updateIncomeSource : createIncomeSource,
        null
    );
    const justSubmitted = useRef(false);

    useEffect(() => {
        if (justSubmitted.current && state === null) onClose();
        justSubmitted.current = false;
    }, [state, onClose]);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 animate-fade-in">
            <div className="w-full max-w-sm rounded bg-surface border border-border p-6 animate-scale-in">
                <h2 className="mb-4 font-display text-lg font-semibold">
                    {isEdit ? 'Editar ingreso' : 'Nueva fuente de ingreso'}
                </h2>
                <form action={formAction} onSubmit={() => { justSubmitted.current = true; }} className="space-y-4">
                    {source && <input type="hidden" name="id" value={source.id} />}
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Nombre</label>
                        <input
                            name="name"
                            type="text"
                            required
                            defaultValue={source?.name}
                            placeholder="Ej: Sueldo, Freelance..."
                            className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-text-soft">Monto</label>
                            <input
                                name="amount"
                                type="number"
                                step="0.01"
                                min="0.01"
                                required
                                defaultValue={source?.amount}
                                placeholder="0"
                                className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-text-soft">Frecuencia</label>
                            <select
                                name="frequency"
                                defaultValue={source?.frequency ?? 'mensual'}
                                className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                            >
                                <option value="mensual">Mensual</option>
                                <option value="quincenal">Quincenal</option>
                                <option value="semanal">Semanal</option>
                            </select>
                        </div>
                    </div>
                    {state?.error && <p className="text-sm text-negative">{state.error}</p>}
                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={onClose} className="px-3 py-2.5 text-sm font-semibold text-text-soft">
                            Cancelar
                        </button>
                        <SubmitButton label={isEdit ? 'Guardar cambios' : 'Agregar'} />
                    </div>
                </form>
            </div>
        </div>
    );
}