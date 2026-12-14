'use client';

import { useState } from 'react';
import { payLoan } from '@/lib/actions/loans';
import type { Account, Loan } from '@/lib/database.types';
import { Modal } from '@/components/shared/Modal';

export function PayLoanModal({
    loan,
    accounts: all,
    fmt,
    onClose,
}: {
    loan: Loan;
    accounts: Account[];
    fmt: (n: number) => string;
    onClose: () => void;
}) {
    const accounts = all.filter((a) => a.type !== 'credito');
    const [accountId, setAccountId] = useState(accounts[0]?.id ?? '');
    const remaining = Math.round((loan.amount - loan.paid_amount) * 100) / 100;
    const [amount, setAmount] = useState(String(remaining));
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleConfirm() {
        if (!accountId) { setError('Elige una cuenta.'); return; }
        const value = Number(amount);
        if (!(value > 0) || value > remaining) { setError(`Escribe un valor entre 1 y ${fmt(remaining)}.`); return; }
        setPending(true);
        const res = await payLoan(loan.id, accountId, value);
        setPending(false);
        if (res.error) setError(res.error);
        else onClose();
    }

    return (
        <Modal onClose={onClose}>
            <h2 className="mb-2 font-display text-lg font-semibold">Registrar pago</h2>
            <p className="mb-4 text-sm text-text-soft">
                {loan.borrower} te debe {fmt(remaining)}. Escribe cuánto te pagó: todo o una parte.
            </p>

            <label htmlFor="pay-amount" className="mb-1 block text-xs font-semibold text-text-soft">Cuánto te pagó</label>
            <input
                id="pay-amount"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                max={remaining}
                value={amount}
                onChange={(e) => { setAmount(e.target.value); setError(null); }}
                className="input mb-1"
            />
            <p className="mb-4 text-xs text-text-soft">
                {Number(amount) > 0 && Number(amount) < remaining
                    ? `Abono: quedan ${fmt(remaining - Number(amount))} por cobrar.`
                    : 'Pago completo del préstamo.'}
            </p>

            <label className="mb-1 block text-xs font-semibold text-text-soft">Cuenta que recibe el dinero</label>
            <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="mb-4 input"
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
                    className="btn-primary px-4 py-2.5 text-sm"
                >
                    {pending ? 'Guardando…' : Number(amount) < remaining ? 'Registrar abono' : 'Confirmar pago'}
                </button>
            </div>
        </Modal>
    );
}
