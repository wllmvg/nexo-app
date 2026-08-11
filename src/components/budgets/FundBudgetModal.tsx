'use client';

import { useState } from 'react';
import { fundBudgetEnvelope } from '@/lib/actions/envelopes';
import { EmojiOrIcon, ACCOUNT_ICON_MAP } from '@/components/icons';
import type { Account, Envelope } from '@/lib/database.types';

export function FundBudgetModal({
    budgetId,
    budgetName,
    existingEnvelope,
    accounts,
    onClose,
}: {
    budgetId: string;
    budgetName: string;
    existingEnvelope: Envelope | null;
    accounts: Account[];
    onClose: () => void;
}) {
    const [accountId, setAccountId] = useState(existingEnvelope?.account_id ?? accounts[0]?.id ?? '');
    const [amount, setAmount] = useState('');
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const existingAccount = accounts.find((a) => a.id === existingEnvelope?.account_id);

    async function handleConfirm() {
        const value = parseFloat(amount);
        if (!value || value <= 0) { setError('Ingresa un monto mayor a cero.'); return; }
        setPending(true);
        setError(null);
        const res = await fundBudgetEnvelope(budgetId, value, existingEnvelope ? undefined : accountId);
        setPending(false);
        if (res.error) setError(res.error);
        else onClose();
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 animate-fade-in">
            <div className="w-full max-w-sm rounded bg-surface border border-border p-6 animate-scale-in">
                <h2 className="mb-2 font-display text-lg font-semibold">Apartar dinero para {budgetName}</h2>
                <p className="mb-4 text-sm text-text-soft">
                    Ese dinero deja de contar en &quot;Tienes&quot; — queda reservado para gastos de este presupuesto. Cuando
                    registres un gasto y elijas que sale de aquí, se descuenta de este apartado, no de &quot;Tienes&quot; otra vez.
                </p>

                {existingEnvelope ? (
                    <p className="mb-4 flex flex-wrap items-center gap-1 text-xs text-text-soft">
                        Se suma a lo que ya tenías apartado, desde{' '}
                        {existingAccount ? <><EmojiOrIcon value={existingAccount.icon} map={ACCOUNT_ICON_MAP} className="h-3 w-3 shrink-0" /> {existingAccount.name}</> : 'la misma cuenta'}{' '}
                        (no se puede cambiar de cuenta una vez creado el apartado).
                    </p>
                ) : (
                    <div className="mb-4">
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Cuenta de origen</label>
                        <select
                            value={accountId}
                            onChange={(e) => setAccountId(e.target.value)}
                            className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                        >
                            {accounts.length === 0 && <option value="">No tienes cuentas</option>}
                            {accounts.map((a) => (
                                <option key={a.id} value={a.id}>{a.name}</option>
                            ))}
                        </select>
                    </div>
                )}

                <label className="mb-1 block text-xs font-semibold text-text-soft">Monto a apartar</label>
                <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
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
                        {pending ? 'Guardando…' : 'Apartar'}
                    </button>
                </div>
            </div>
        </div>
    );
}