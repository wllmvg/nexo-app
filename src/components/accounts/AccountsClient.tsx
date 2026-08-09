'use client';

import { useState } from 'react';
import { AccountModal } from './AccountModal';
import { deleteAccount } from '@/lib/actions/accounts';
import { formatCurrency } from '@/lib/format';
import type { Account, Profile } from '@/lib/database.types';

export function AccountsClient({ accounts, profile }: { accounts: Account[]; profile: Profile }) {
    const [modalAccount, setModalAccount] = useState<Account | null | 'new'>(null);
    const fmt = (n: number) => formatCurrency(n, profile);

    const tienes = accounts.filter((a) => a.balance > 0).reduce((s, a) => s + a.balance, 0);
    const debes = accounts.filter((a) => a.balance < 0).reduce((s, a) => s + Math.abs(a.balance), 0);

    async function handleDelete(id: string) {
        if (!confirm('¿Eliminar esta cuenta? También se borran sus movimientos.')) return;
        await deleteAccount(id);
    }

    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="font-display text-2xl font-semibold">Cuentas</h1>
                    <p className="text-sm text-text-soft">De dónde viene y hacia dónde va tu dinero</p>
                </div>
                <button
                    onClick={() => setModalAccount('new')}
                    className="rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-surface"
                >
                    + Agregar cuenta
                </button>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-4">
                <div className="rounded bg-surface border border-border p-5 shadow">
                    <h3 className="mb-3 text-[12.5px] font-semibold uppercase tracking-wide text-text-soft">Tienes</h3>
                    <div className="font-mono text-2xl font-bold text-positive">{fmt(tienes)}</div>
                </div>
                <div className="rounded bg-surface border border-border p-5 shadow">
                    <h3 className="mb-3 text-[12.5px] font-semibold uppercase tracking-wide text-text-soft">Debes</h3>
                    <div className="font-mono text-2xl font-bold text-negative">{fmt(debes)}</div>
                </div>
            </div>

            <div className="flex flex-col gap-2.5">
                {accounts.length === 0 && (
                    <p className="rounded bg-surface border border-border p-8 text-center text-sm text-text-soft">
                        Agrega tu primera cuenta para empezar a organizar de dónde viene tu dinero.
                    </p>
                )}
                {accounts.map((a) => (
                    <div key={a.id} className="flex items-center gap-3.5 rounded-sm border border-border bg-surface p-4 shadow">
                        <div
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg"
                            style={{ background: `${a.color}22`, color: a.color }}
                        >
                            {a.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="text-[14.5px] font-semibold">{a.name}</div>
                            <div className="text-xs text-text-soft">
                                {a.type === 'credito' ? 'Deuda / crédito' : 'Cuenta'} · Saldo inicial {fmt(a.initial_balance)}
                            </div>
                        </div>
                        <div className={`font-mono text-[15.5px] font-bold ${a.balance < 0 ? 'text-negative' : 'text-positive'}`}>
                            {fmt(a.balance)}
                        </div>
                        <button onClick={() => setModalAccount(a)} className="p-1.5 text-text-soft hover:text-text" title="Editar">
                            ✎
                        </button>
                        <button onClick={() => handleDelete(a.id)} className="p-1.5 text-text-soft hover:text-negative" title="Eliminar">
                            ✕
                        </button>
                    </div>
                ))}
            </div>

            {modalAccount !== null && (
                <AccountModal account={modalAccount === 'new' ? null : modalAccount} onClose={() => setModalAccount(null)} />
            )}
        </div>
    );
}