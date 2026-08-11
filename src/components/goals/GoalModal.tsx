'use client';

import { useEffect, useRef } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { createGoal, updateGoal, type ActionState } from '@/lib/actions/goals';
import type { Goal } from '@/lib/database.types';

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

export function GoalModal({ goal, onClose }: { goal: Goal | null; onClose: () => void }) {
    const isEdit = !!goal;
    const [state, formAction] = useFormState<ActionState, FormData>(isEdit ? updateGoal : createGoal, null);
    const justSubmitted = useRef(false);

    useEffect(() => {
        if (justSubmitted.current && state === null) onClose();
        justSubmitted.current = false;
    }, [state, onClose]);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 animate-fade-in">
            <div className="my-8 w-full max-w-sm rounded bg-surface border border-border p-6 animate-scale-in">
                <h2 className="mb-4 font-display text-lg font-semibold">{isEdit ? 'Editar meta' : 'Nueva meta'}</h2>

                <form action={formAction} onSubmit={() => { justSubmitted.current = true; }} className="space-y-4">
                    {goal && <input type="hidden" name="id" value={goal.id} />}

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Nombre</label>
                        <input
                            name="name"
                            type="text"
                            required
                            defaultValue={goal?.name}
                            placeholder="Ej: Viaje a la playa"
                            className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Meta (monto total)</label>
                        <input
                            name="target"
                            type="number"
                            step="0.01"
                            min="0.01"
                            required
                            defaultValue={goal?.target}
                            placeholder="0"
                            className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Fecha límite (opcional)</label>
                        <input
                            name="targetDate"
                            type="text"
                            defaultValue={goal?.target_date ?? ''}
                            placeholder="Ej: Dic 2026"
                            className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                        />
                    </div>

                    {state?.error && <p className="text-sm text-negative">{state.error}</p>}

                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={onClose} className="px-3 py-2.5 text-sm font-semibold text-text-soft">
                            Cancelar
                        </button>
                        <SubmitButton label={isEdit ? 'Guardar cambios' : 'Crear meta'} />
                    </div>
                </form>
            </div>
        </div>
    );
}