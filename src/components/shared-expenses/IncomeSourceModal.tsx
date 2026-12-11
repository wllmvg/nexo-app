'use client';

import { useEffect, useRef } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { createIncomeSource, updateIncomeSource, type ActionState } from '@/lib/actions/income';
import type { IncomeSource } from '@/lib/database.types';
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
        <Modal onClose={onClose}>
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
                        className="input"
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
                            className="input"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Frecuencia</label>
                        <select
                            name="frequency"
                            defaultValue={source?.frequency ?? 'mensual'}
                            className="input"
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
        </Modal>
    );
}