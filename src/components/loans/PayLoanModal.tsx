'use client';

import { useState } from 'react';
import { payLoan } from '@/lib/actions/loans';
import type { Account, Loan } from '@/lib/database.types';

export function PayLoanModal({
    loan,
    accounts,
    onClose,
}: {
    loan: Loan;
    accounts: Account[];
    onClose: () => void;
}) {
    const [accountId, setAccountId] = useState(accounts[0]?.id ?? '');
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleConfirm() {
        if (!accountId) { setError('Elige una cuenta.'); return; }
        setPending(true);
        const res = await payLoan(loan.id, accountId);
        setPending(false);
        if (res.error) setError(res.error);
        else onClose();
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 animate-fade-in">
            <div className="w-full max-w-sm rounded bg-surface border border-border p-6 animate-scale-in">
                <h2 className="mb-2 font-display text-lg font-semibold">Marcar como pagado</h2>
                <p className="mb-4 text-sm text-text-soft">
                    {loan.borrower} te devolvió el préstamo — elige a qué cuenta llega el dinero.
                </p>

                <label className="mb-1 block text-xs font-semibold text-text-soft">Cuenta que recibe el dinero</label>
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
