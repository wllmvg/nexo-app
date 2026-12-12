'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { transferBetweenAccounts, type ActionState } from '@/lib/actions/transactions';
import { todayISO } from '@/lib/reminders-utils';
import type { Account } from '@/lib/database.types';
import { Modal } from '@/components/shared/Modal';

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            className="btn-primary px-4 py-2.5 text-sm"
        >
            {pending ? 'Transfiriendo…' : 'Transferir'}
        </button>
    );
}

export function TransferModal({ accounts, onClose }: { accounts: Account[]; onClose: () => void }) {
    const [state, formAction] = useFormState<ActionState, FormData>(transferBetweenAccounts, null);
    const justSubmitted = useRef(false);
    const [fromAccountId, setFromAccountId] = useState(accounts[0]?.id ?? '');

    useEffect(() => {
        if (justSubmitted.current && state === null) onClose();
        justSubmitted.current = false;
    }, [state, onClose]);

    const toOptions = accounts.filter((a) => a.id !== fromAccountId);

    return (
        <Modal onClose={onClose}>
            <h2 className="mb-4 font-display text-lg font-semibold">Transferir entre cuentas</h2>

            <form action={formAction} onSubmit={() => { justSubmitted.current = true; }} className="space-y-4">
                <div>
                    <label className="mb-1 block text-xs font-semibold text-text-soft">Desde</label>
                    <select
                        name="fromAccountId"
                        value={fromAccountId}
                        onChange={(e) => setFromAccountId(e.target.value)}
                        className="input"
                    >
                        {accounts.map((a) => (
                            <option key={a.id} value={a.id}>{a.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="mb-1 block text-xs font-semibold text-text-soft">Hacia</label>
                    <select
                        name="toAccountId"
                        defaultValue={toOptions[0]?.id ?? ''}
                        className="input"
                    >
                        {toOptions.length === 0 && <option value="">Agrega otra cuenta primero</option>}
                        {toOptions.map((a) => (
                            <option key={a.id} value={a.id}>{a.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="mb-1 block text-xs font-semibold text-text-soft">Monto</label>
                    <input
                        name="amount"
                        type="number"
                        step="0.01"
                        min="0.01"
                        required
                        placeholder="0"
                        className="input"
                    />
                </div>
                <div>
                    <label className="mb-1 block text-xs font-semibold text-text-soft">Fecha</label>
                    <input
                        name="date"
                        type="date"
                        required
                        defaultValue={todayISO()}
                        className="input"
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
        </Modal>
    );
}
