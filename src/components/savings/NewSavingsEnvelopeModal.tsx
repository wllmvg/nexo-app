'use client';

import { useEffect, useRef } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { createEnvelope, type ActionState } from '@/lib/actions/envelopes';
import type { Account } from '@/lib/database.types';

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            className="rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-surface disabled:opacity-60"
        >
            {pending ? 'Guardando…' : 'Crear apartado'}
        </button>
    );
}

export function NewSavingsEnvelopeModal({ accounts, onClose }: { accounts: Account[]; onClose: () => void }) {
    const [state, formAction] = useFormState<ActionState, FormData>(createEnvelope, null);
    const justSubmitted = useRef(false);

    useEffect(() => {
        if (justSubmitted.current && state === null) onClose();
        justSubmitted.current = false;
    }, [state, onClose]);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 animate-fade-in">
            <div className="w-full max-w-sm rounded bg-surface border border-border p-6 animate-scale-in">
                <h2 className="mb-2 font-display text-lg font-semibold">Nuevo apartado de ahorro</h2>
                <p className="mb-4 text-sm text-text-soft">
                    El dinero que le pongas deja de contar en &quot;Tienes&quot; — sigue en tu cuenta, solo queda reservado.
                </p>

                <form action={formAction} onSubmit={() => { justSubmitted.current = true; }} className="space-y-4">
                    <input type="hidden" name="kind" value="ahorro" />

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Nombre</label>
                        <input
                            name="name"
                            type="text"
                            required
                            placeholder="Ej: Vacaciones, Colchón de emergencia..."
                            className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Cuenta de origen</label>
                        <select
                            name="accountId"
                            required
                            defaultValue={accounts[0]?.id ?? ''}
                            className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                        >
                            {accounts.length === 0 && <option value="">Agrega una cuenta primero</option>}
                            {accounts.map((a) => (
                                <option key={a.id} value={a.id}>{a.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Cuánto quieres apartar ahora (opcional)</label>
                        <input
                            name="amount"
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                        />
                    </div>

                    {state?.error && <p className="text-sm text-negative">{state.error}</p>}

                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={onClose} className="px-3 py-2.5 text-sm font-semibold text-text-soft">
                            Cancelar
                        </button>
                        <SubmitButton />
                    </div>
                </form>
            </div>
        </div>
    );
}