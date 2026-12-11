'use client';

import { useState } from 'react';
import { fundEnvelope, withdrawFromEnvelope } from '@/lib/actions/envelopes';
import type { Envelope } from '@/lib/database.types';
import { Modal } from '@/components/shared/Modal';

// Reutilizable para cualquier apartado (ahorro o presupuesto) — agregar
// dinero o devolverlo a "Tienes", en un solo modal.
export function EnvelopeMovementModal({
    envelope,
    onClose,
    initialMode = 'fund',
}: {
    envelope: Envelope;
    onClose: () => void;
    initialMode?: 'fund' | 'withdraw';
}) {
    const [mode, setMode] = useState<'fund' | 'withdraw'>(initialMode);
    const [amount, setAmount] = useState('');
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleConfirm() {
        const value = parseFloat(amount);
        if (!value || value <= 0) { setError('Ingresa un monto mayor a cero.'); return; }
        setPending(true);
        setError(null);
        const res = mode === 'fund' ? await fundEnvelope(envelope.id, value) : await withdrawFromEnvelope(envelope.id, value);
        setPending(false);
        if (res.error) setError(res.error);
        else onClose();
    }

    return (
        <Modal onClose={onClose}>
            <h2 className="mb-4 font-display text-lg font-semibold">{envelope.name}</h2>

            <div className="mb-4 flex gap-2 rounded-sm bg-surface-alt p-1">
                <button
                    type="button"
                    onClick={() => setMode('fund')}
                    className={`flex-1 rounded-sm py-2 text-sm font-semibold ${mode === 'fund' ? 'bg-primary text-surface' : 'text-text-soft'}`}
                >
                    Agregar dinero
                </button>
                <button
                    type="button"
                    onClick={() => setMode('withdraw')}
                    className={`flex-1 rounded-sm py-2 text-sm font-semibold ${mode === 'withdraw' ? 'bg-negative text-surface' : 'text-text-soft'}`}
                >
                    Devolver a Tienes
                </button>
            </div>

            <label className="mb-1 block text-xs font-semibold text-text-soft">Monto</label>
            <input
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="mb-4 input"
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
                    className="btn-primary px-4 py-2.5 text-sm"
                >
                    {pending ? 'Guardando…' : 'Confirmar'}
                </button>
            </div>
        </Modal>
    );
}