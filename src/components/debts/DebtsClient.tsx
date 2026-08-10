'use client';

import { useMemo, useState } from 'react';
import { DebtModal } from './DebtModal';
import { deleteDebt, payInstallment } from '@/lib/actions/debts';
import { formatCurrency } from '@/lib/format';
import { PencilIcon, XIcon, CheckIcon } from '@/components/icons';
import type { Account, Profile } from '@/lib/database.types';
import type { DebtWithInstallments } from '@/lib/data/debts';

const STATUS_LABEL: Record<string, string> = { pendiente: 'pendiente', pagando: 'pagando', pagada: 'pagada' };

export function DebtsClient({
    debts,
    accounts,
    profile,
}: {
    debts: DebtWithInstallments[];
    accounts: Account[];
    profile: Profile;
}) {
    const [modalDebt, setModalDebt] = useState<DebtWithInstallments | null | 'new'>(null);
    const [filter, setFilter] = useState<'activas' | 'pagadas'>('activas');
    const fmt = (n: number) => formatCurrency(n, profile);

    const filtered = useMemo(
        () => debts.filter((d) => (filter === 'pagadas' ? d.status === 'pagada' : d.status !== 'pagada')),
        [debts, filter]
    );

    async function handleDelete(id: string) {
        if (!confirm('¿Eliminar esta deuda?')) return;
        await deleteDebt(id);
    }
    async function handlePay(debtId: string, installmentId: string, number: number) {
        if (!confirm(`¿Marcar la cuota ${number} como pagada y registrar el gasto?`)) return;
        await payInstallment(debtId, installmentId);
    }

    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="font-display text-2xl font-semibold">Deudas</h1>
                    <p className="text-sm text-text-soft">Lo que debes, a quién y cómo lo estás pagando</p>
                </div>
                <button
                    onClick={() => setModalDebt('new')}
                    className="rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-surface"
                >
                    + Nueva deuda
                </button>
            </div>

            <div className="mb-5 flex max-w-xs gap-2 rounded-sm bg-surface-alt p-1">
                <button
                    onClick={() => setFilter('activas')}
                    className={`flex-1 rounded-sm py-2 text-sm font-semibold ${filter === 'activas' ? 'bg-primary text-surface' : 'text-text-soft'}`}
                >
                    Activas
                </button>
                <button
                    onClick={() => setFilter('pagadas')}
                    className={`flex-1 rounded-sm py-2 text-sm font-semibold ${filter === 'pagadas' ? 'bg-primary text-surface' : 'text-text-soft'}`}
                >
                    Pagadas
                </button>
            </div>

            {filtered.length === 0 && (
                <p className="rounded bg-surface border border-border p-8 text-center text-sm text-text-soft">
                    {filter === 'pagadas' ? 'Aún no has terminado de pagar ninguna deuda.' : 'No tienes deudas activas.'}
                </p>
            )}

            <div className="flex flex-col gap-3.5">
                {filtered.map((d) => {
                    const paid = d.installments.filter((i) => i.paid);
                    const paidSum = paid.reduce((s, i) => s + i.amount, 0);
                    const remaining = Math.max(0, Math.round((d.total_amount - paidSum) * 100) / 100);
                    const nextIdx = d.installments.findIndex((i) => !i.paid);
                    const nextInstallment = nextIdx >= 0 ? d.installments[nextIdx] : null;
                    const badgeClass =
                        d.status === 'pagada'
                            ? 'bg-positive text-white'
                            : d.status === 'pagando'
                                ? 'border border-[#e0b04b55] bg-[#e0b04b22] text-[#c8912a]'
                                : 'border border-border bg-surface-alt text-text-soft';
                    return (
                        <div key={d.id} className="rounded bg-surface border border-border p-5 shadow">
                            <div className="mb-2.5 flex items-start justify-between gap-2">
                                <div>
                                    <div className="font-display text-[16.5px] font-semibold">{d.title}</div>
                                    <div className="text-xs text-text-soft">
                                        {d.creditor}
                                        {d.description ? ` · ${d.description}` : ''}
                                    </div>
                                </div>
                                <div className="flex shrink-0 items-center gap-1.5">
                                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${badgeClass}`}>
                                        {STATUS_LABEL[d.status]}
                                    </span>
                                    <button onClick={() => setModalDebt(d)} className="p-1 text-text-soft hover:text-text" title="Editar">
                                        <PencilIcon />
                                    </button>
                                    <button onClick={() => handleDelete(d.id)} className="p-1 text-text-soft hover:text-negative" title="Eliminar">
                                        <XIcon />
                                    </button>
                                </div>
                            </div>
                            <div className="mb-2.5 flex flex-wrap gap-4 font-mono text-xs text-text-soft">
                                <span>Total <b className="text-text">{fmt(d.total_amount)}</b></span>
                                <span>Restante <b className="text-text">{fmt(remaining)}</b></span>
                                <span>Próxima cuota <b className="text-text">{nextInstallment ? fmt(nextInstallment.amount) : '—'}</b></span>
                                <span>Vence <b className="text-text">{d.due_date ?? 'Sin fecha límite'}</b></span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {d.installments.map((i, idx) => (
                                    <button
                                        key={i.id}
                                        disabled={i.paid || idx !== nextIdx}
                                        onClick={() => handlePay(d.id, i.id, i.number)}
                                        title={`Cuota ${i.number} · ${fmt(i.amount)} · vence ${i.due_date}`}
                                        className={`flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-bold ${i.paid
                                                ? 'border-positive bg-positive text-white'
                                                : idx === nextIdx
                                                    ? 'cursor-pointer border-primary bg-primary text-surface'
                                                    : 'border-border text-text-soft'
                                            }`}
                                    >
                                        {i.paid ? <CheckIcon className="h-3.5 w-3.5" /> : i.number}
                                    </button>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>

            {modalDebt !== null && (
                <DebtModal
                    debt={modalDebt === 'new' ? null : modalDebt}
                    accounts={accounts}
                    profile={profile}
                    onClose={() => setModalDebt(null)}
                />
            )}
        </div>
    );
}