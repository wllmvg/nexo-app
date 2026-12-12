'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AccountModal } from './AccountModal';
import { TransferModal } from './TransferModal';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { deleteAccount } from '@/lib/actions/accounts';
import { formatCurrency } from '@/lib/format';
import { PencilIcon, XIcon, ArrowLeftRightIcon, EmojiOrIcon, ACCOUNT_ICON_MAP, PlusIcon } from '@/components/icons';
import type { Account, Envelope, Profile } from '@/lib/database.types';

export function AccountsClient({
    accounts,
    envelopes,
    profile,
}: {
    accounts: Account[];
    envelopes: Envelope[];
    profile: Profile;
}) {
    const [modalAccount, setModalAccount] = useState<Account | null | 'new'>(null);
    const [transferOpen, setTransferOpen] = useState(false);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const fmt = (n: number) => formatCurrency(n, profile);

    // Las tarjetas de crédito viven en /tarjetas; totales y transferencias sí las cuentan.
    const wallets = accounts.filter((a) => a.type !== 'credito');
    const envelopesTotal = envelopes.reduce((s, e) => s + Number(e.balance), 0);
    const tienesRaw = accounts.filter((a) => a.balance > 0).reduce((s, a) => s + a.balance, 0);
    const tienes = Math.max(0, tienesRaw - envelopesTotal);
    const debes = accounts.filter((a) => a.balance < 0).reduce((s, a) => s + Math.abs(a.balance), 0);

    async function handleDelete(id: string) {
        await deleteAccount(id);
        setConfirmDeleteId(null);
    }

    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="font-display text-2xl font-semibold">Cuentas</h1>
                    <p className="text-sm text-text-soft">De dónde viene y hacia dónde va tu dinero</p>
                </div>
                <div className="flex gap-2">
                    {accounts.length >= 2 && (
                        <button
                            onClick={() => setTransferOpen(true)}
                            className="flex items-center gap-1.5 rounded-sm border border-border bg-surface px-4 py-2.5 text-sm font-semibold"
                        >
                            <ArrowLeftRightIcon className="h-4 w-4" /> Transferir
                        </button>
                    )}
                    <button
                        onClick={() => setModalAccount('new')}
                        className="btn-primary px-4 py-2.5 text-sm"
                    >
                        <PlusIcon className="mr-1.5 inline h-4 w-4 align-[-3px]" />Agregar cuenta
                    </button>
                </div>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-4">
                <div className="rounded bg-surface border border-border p-5 shadow">
                    <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-text-soft">Tienes</h3>
                    <div className="font-mono text-2xl font-bold text-positive">{fmt(tienes)}</div>
                    {envelopesTotal > 0 && (
                        <p className="mt-1 text-[11px] text-text-soft">
                            No incluye {fmt(envelopesTotal)} que tienes{' '}
                            <Link href="/ahorro" className="font-semibold text-primary-dark">ahorrado o separado</Link>
                        </p>
                    )}
                </div>
                <div className="rounded bg-surface border border-border p-5 shadow">
                    <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-text-soft">Debes</h3>
                    <div className="font-mono text-2xl font-bold text-negative">{fmt(debes)}</div>
                </div>
            </div>

            <div className="flex flex-col gap-2.5">
                {wallets.length === 0 && (
                    <p className="rounded bg-surface border border-border p-8 text-center text-sm text-text-soft">
                        Agrega tu primera cuenta para empezar a organizar de dónde viene tu dinero.
                    </p>
                )}
                {wallets.map((a) => (
                    <div key={a.id} className="flex items-center gap-3.5 rounded-sm border border-border bg-surface p-4 shadow">
                        <div
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                            style={{ background: `${a.color}22`, color: a.color }}
                        >
                            <EmojiOrIcon value={a.icon} map={ACCOUNT_ICON_MAP} className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="text-[15px] font-semibold">{a.name}</div>
                            <div className="text-xs text-text-soft">
                                Cuenta · Saldo inicial {fmt(a.initial_balance)}
                            </div>
                        </div>
                        <div className={`font-mono text-[15px] font-bold ${a.balance < 0 ? 'text-negative' : 'text-positive'}`}>
                            {fmt(a.balance)}
                        </div>
                        <button onClick={() => setModalAccount(a)} className="p-1.5 text-text-soft hover:text-text" title="Editar">
                            <PencilIcon />
                        </button>
                        <button onClick={() => setConfirmDeleteId(a.id)} className="p-1.5 text-text-soft hover:text-negative" title="Eliminar">
                            <XIcon />
                        </button>
                    </div>
                ))}
            </div>

            {modalAccount !== null && (
                <AccountModal account={modalAccount === 'new' ? null : modalAccount} onClose={() => setModalAccount(null)} />
            )}
            {transferOpen && <TransferModal accounts={accounts} onClose={() => setTransferOpen(false)} />}
            {confirmDeleteId && (
                <ConfirmModal
                    message="¿Eliminar esta cuenta? También se borran sus movimientos."
                    onConfirm={() => handleDelete(confirmDeleteId)}
                    onCancel={() => setConfirmDeleteId(null)}
                />
            )}
        </div>
    );
}