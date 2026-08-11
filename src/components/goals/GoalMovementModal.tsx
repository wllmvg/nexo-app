'use client';

import { useState } from 'react';
import { addContribution } from '@/lib/actions/goals';
import type { GoalMovementType } from '@/lib/database.types';
import type { GoalWithContributions } from '@/lib/data/goals';

export function GoalMovementModal({ goal, onClose }: { goal: GoalWithContributions; onClose: () => void }) {
    const [type, setType] = useState<GoalMovementType>('aporte');
    const [amount, setAmount] = useState('');
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleConfirm() {
        const value = parseFloat(amount);
        if (!value || value <= 0) { setError('Ingresa un monto mayor a cero.'); return; }
        setPending(true);
        const formData = new FormData();
        formData.set('goalId', goal.id);
        formData.set('type', type);
        formData.set('amount', String(value));
        const res = await addContribution(null, formData);
        setPending(false);
        if (res?.error) setError(res.error);
        else onClose();
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 animate-fade-in">
            <div className="w-full max-w-sm rounded bg-surface border border-border p-6 animate-scale-in">
                <h2 className="mb-4 font-display text-lg font-semibold">{goal.name}</h2>

                <div className="mb-4 flex gap-2 rounded-sm bg-surface-alt p-1">
                    <button
                        type="button"
                        onClick={() => setType('aporte')}
                        className={`flex-1 rounded-sm py-2 text-sm font-semibold ${type === 'aporte' ? 'bg-primary text-surface' : 'text-text-soft'}`}
                    >
                        Aportar
                    </button>
                    <button
                        type="button"
                        onClick={() => setType('retiro')}
                        className={`flex-1 rounded-sm py-2 text-sm font-semibold ${type === 'retiro' ? 'bg-negative text-white' : 'text-text-soft'}`}
                    >
                        Retirar
                    </button>
                </div>

                <label className="mb-1 block text-xs font-semibold text-text-soft">Monto</label>
                <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0"
                    className="mb-4 w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                />

                {error && <p className="mb-3 text-sm text-negative">{error}</p>}

                <div className="flex justify-end gap-2">
                    <button type="button" onClick={onClose} className="px-3 py-2.5 text-sm font-semibold text-text-soft">
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={handleConfirm}
                        disabled={pending}
                        className="rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-surface disabled:opacity-60"
                    >
                        {pending ? 'Guardando…' : 'Confirmar'}
                    </button>
                </div>
            </div>
        </div>
    );
}