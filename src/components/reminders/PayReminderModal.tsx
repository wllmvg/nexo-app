'use client';

import { useState } from 'react';
import { payReminder } from '@/lib/actions/reminders';
import type { Account, PaymentReminder } from '@/lib/database.types';

// Pedir la cuenta EN ESTE momento (en vez de usar la guardada en el
// recordatorio) es intencional: si el recordatorio es "en pareja" y lo creó
// tu pareja, la cuenta guardada podría ser suya — y tú no puedes escribir
// ahí. Siempre pagas desde una cuenta tuya, elegida aquí.
export function PayReminderModal({
    reminder,
    accounts,
    onClose,
}: {
    reminder: PaymentReminder;
    accounts: Account[];
    onClose: () => void;
}) {
    const [accountId, setAccountId] = useState(
        accounts.find((a) => a.id === reminder.account_id)?.id ?? accounts[0]?.id ?? ''
    );
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleConfirm() {
        if (!accountId) { setError('Elige una cuenta.'); return; }
        setPending(true);
        const res = await payReminder(reminder.id, accountId);
        setPending(false);
        if (res.error) setError(res.error);
        else onClose();
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 animate-fade-in">
            <div className="w-full max-w-sm rounded bg-surface border border-border p-6 animate-scale-in">
                <h2 className="mb-2 font-display text-lg font-semibold">Marcar como pagado</h2>
                <p className="mb-4 text-sm text-text-soft">
                    {reminder.name} — se registrará el gasto en la cuenta que elijas.
                </p>

                <label className="mb-1 block text-xs font-semibold text-text-soft">Cuenta desde donde pagas</label>
                <select
                    value={accountId}
                    onChange={(e) => setAccountId(e.target.value)}
                    className="mb-4 w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                >
                    {accounts.length === 0 && <option value="">No tienes cuentas</option>}
                    {accounts.map((a) => (
                        <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                </select>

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
                        {pending ? 'Guardando…' : 'Confirmar pago'}
                    </button>
                </div>
            </div>
        </div>
    );
}