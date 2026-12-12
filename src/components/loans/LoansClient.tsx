'use client';

import { useMemo, useState } from 'react';
import { LoanModal } from './LoanModal';
import { PayLoanModal } from './PayLoanModal';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { deleteLoan, unpayLoan } from '@/lib/actions/loans';
import { formatCurrency } from '@/lib/format';
import { PencilIcon, XIcon, CheckIcon, Undo2Icon, PlusIcon } from '@/components/icons';
import type { Account, Loan, Profile } from '@/lib/database.types';

export function LoansClient({
    loans,
    accounts,
    profile,
}: {
    loans: Loan[];
    accounts: Account[];
    profile: Profile;
}) {
    const [modalLoan, setModalLoan] = useState<Loan | null | 'new'>(null);
    const [payingLoan, setPayingLoan] = useState<Loan | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const [confirmUnpayId, setConfirmUnpayId] = useState<string | null>(null);
    const [filter, setFilter] = useState<'activos' | 'pagados'>('activos');
    const fmt = (n: number) => formatCurrency(n, profile);

    const filtered = useMemo(
        () => loans.filter((l) => (filter === 'pagados' ? l.status === 'pagado' : l.status !== 'pagado')),
        [loans, filter]
    );

    async function handleDelete(id: string) {
        await deleteLoan(id);
        setConfirmDeleteId(null);
    }

    async function handleUnpay(id: string) {
        await unpayLoan(id);
        setConfirmUnpayId(null);
    }

    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="font-display text-2xl font-semibold">Préstamos</h1>
                    <p className="text-sm text-text-soft">Dinero que prestaste y aún no te han devuelto</p>
                </div>
                <button
                    onClick={() => setModalLoan('new')}
                    className="btn-primary px-4 py-2.5 text-sm"
                >
                    <PlusIcon className="mr-1.5 inline h-4 w-4 align-[-3px]" />Nuevo préstamo
                </button>
            </div>

            <div className="mb-5 flex max-w-xs gap-2 rounded-sm bg-surface-alt p-1">
                <button
                    onClick={() => setFilter('activos')}
                    className={`flex-1 rounded-sm py-2 text-sm font-semibold ${filter === 'activos' ? 'bg-primary text-surface' : 'text-text-soft'}`}
                >
                    Activos
                </button>
                <button
                    onClick={() => setFilter('pagados')}
                    className={`flex-1 rounded-sm py-2 text-sm font-semibold ${filter === 'pagados' ? 'bg-primary text-surface' : 'text-text-soft'}`}
                >
                    Pagados
                </button>
            </div>

            {filtered.length === 0 && (
                <p className="rounded bg-surface border border-border p-8 text-center text-sm text-text-soft">
                    {filter === 'pagados' ? 'Nadie te ha devuelto un préstamo todavía.' : 'No tienes préstamos activos.'}
                </p>
            )}

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((l) => (
                    <div
                        key={l.id}
                        className={`rounded border p-4 shadow ${l.status === 'pagado' ? 'border-positive/40 bg-positive/5' : 'border-border bg-surface'}`}
                    >
                        <div className="mb-2 flex items-start justify-between gap-2">
                            <div>
                                <div className="text-[15px] font-semibold">{l.borrower}</div>
                                <div className="text-xs text-text-soft">{l.description || l.date_lent}</div>
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                                {l.status === 'pagado' ? (
                                    <span className="flex items-center gap-1 rounded-full bg-positive px-2 py-0.5 text-[11px] font-bold text-surface">
                                        <CheckIcon className="h-3 w-3" /> Pagado
                                    </span>
                                ) : (
                                    <span className="rounded-full border border-border bg-surface-alt px-2 py-0.5 text-[11px] font-bold text-text-soft">
                                        Pendiente
                                    </span>
                                )}
                                <button onClick={() => setModalLoan(l)} className="p-1 text-text-soft hover:text-text" title="Editar">
                                    <PencilIcon />
                                </button>
                                <button onClick={() => setConfirmDeleteId(l.id)} className="p-1 text-text-soft hover:text-negative" title="Eliminar">
                                    <XIcon />
                                </button>
                            </div>
                        </div>
                        <div className="mb-2 flex items-baseline justify-between">
                            <span className="font-mono text-[15px] font-bold">
                                {fmt(l.status === 'pagado' ? l.amount : l.amount - l.paid_amount)}
                                {l.status !== 'pagado' && l.paid_amount > 0 && (
                                    <span className="ml-2 font-sans text-xs font-normal text-text-soft">
                                        de {fmt(l.amount)} · abonado {fmt(l.paid_amount)}
                                    </span>
                                )}
                            </span>
                            <span className="text-xs text-text-soft">{l.due_date ?? 'Sin fecha límite'}</span>
                        </div>
                        {l.status === 'pagado' ? (
                            <button
                                onClick={() => setConfirmUnpayId(l.id)}
                                className="flex w-full items-center justify-center gap-1.5 rounded-sm bg-surface-alt py-2 text-xs font-semibold text-text-soft"
                            >
                                <Undo2Icon className="h-3.5 w-3.5" /> Deshacer pago
                            </button>
                        ) : (
                            <button
                                onClick={() => setPayingLoan(l)}
                                className="w-full btn-primary py-2 text-xs"
                            >
                                Marcar como pagado
                            </button>
                        )}
                    </div>
                ))}
            </div>

            {modalLoan !== null && (
                <LoanModal loan={modalLoan === 'new' ? null : modalLoan} onClose={() => setModalLoan(null)} />
            )}
            {payingLoan && (
                <PayLoanModal loan={payingLoan} accounts={accounts} onClose={() => setPayingLoan(null)} />
            )}
            {confirmDeleteId && (
                <ConfirmModal
                    message="¿Eliminar este préstamo?"
                    onConfirm={() => handleDelete(confirmDeleteId)}
                    onCancel={() => setConfirmDeleteId(null)}
                />
            )}
            {confirmUnpayId && (
                <ConfirmModal
                    message="¿Deshacer este pago? Se borra el ingreso y el dinero sale de la cuenta donde entró."
                    confirmLabel="Deshacer pago"
                    onConfirm={() => handleUnpay(confirmUnpayId)}
                    onCancel={() => setConfirmUnpayId(null)}
                />
            )}
        </div>
    );
}
