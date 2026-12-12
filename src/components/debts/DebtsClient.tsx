'use client';

import { useMemo, useState } from 'react';
import { DebtModal } from './DebtModal';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { deleteDebt, payInstallment, unpayInstallment } from '@/lib/actions/debts';
import { addToGoogleCalendar } from '@/lib/actions/google';
import { formatCurrency } from '@/lib/format';
import { PencilIcon, XIcon, CheckIcon, CalendarIcon, Undo2Icon, PlusIcon } from '@/components/icons';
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
    const [addedId, setAddedId] = useState<string | null>(null);
    const [errorState, setErrorState] = useState<{ id: string; message: string } | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const [confirmPay, setConfirmPay] = useState<{ debtId: string; installmentId: string; number: number } | null>(null);
    const [confirmUnpay, setConfirmUnpay] = useState<{ debtId: string; installmentId: string; number: number } | null>(null);
    const fmt = (n: number) => formatCurrency(n, profile);

    const filtered = useMemo(
        () => debts.filter((d) => (filter === 'pagadas' ? d.status === 'pagada' : d.status !== 'pagada')),
        [debts, filter]
    );

    async function handleDelete(id: string) {
        await deleteDebt(id);
        setConfirmDeleteId(null);
    }
    async function handlePay() {
        if (!confirmPay) return;
        await payInstallment(confirmPay.debtId, confirmPay.installmentId);
        setConfirmPay(null);
    }
    async function handleUnpay() {
        if (!confirmUnpay) return;
        await unpayInstallment(confirmUnpay.debtId, confirmUnpay.installmentId);
        setConfirmUnpay(null);
    }

    async function handleAddToCalendar(d: DebtWithInstallments, dueDate: string) {
        if (!profile.google_refresh_token) {
            window.location.href = '/api/google/connect';
            return;
        }
        const res = await addToGoogleCalendar({
            title: d.title,
            description: `${fmt(d.total_amount)} · ${d.creditor}`,
            date: dueDate,
            monthly: false,
        });
        if (res.error) { setErrorState({ id: d.id, message: res.error }); return; }
        setAddedId(d.id);
        setTimeout(() => setAddedId(null), 2000);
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
                    className="btn-primary px-4 py-2.5 text-sm"
                >
                    <PlusIcon className="mr-1.5 inline h-4 w-4 align-[-3px]" />Nueva deuda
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
                    // Solo la cuota pagada MÁS RECIENTE se puede deshacer (por si te
                    // equivocaste) — las anteriores quedan fijas, igual criterio que
                    // "editar" respeta lo ya pagado (ver updateDebt).
                    const lastPaidIdx = paid.length === 0 ? -1 : (nextIdx === -1 ? d.installments.length - 1 : nextIdx - 1);
                    const badgeClass =
                        d.status === 'pagada'
                            ? 'bg-positive text-surface'
                            : d.status === 'pagando'
                                ? 'border border-warning bg-surface-alt text-text'
                                : 'border border-border bg-surface-alt text-text-soft';
                    return (
                        <div key={d.id} className="rounded bg-surface border border-border p-5 shadow">
                            <div className="mb-2.5 flex items-start justify-between gap-2">
                                <div>
                                    <div className="font-display text-base font-semibold">{d.title}</div>
                                    <div className="text-xs text-text-soft">
                                        {d.creditor}
                                        {d.description ? ` · ${d.description}` : ''}
                                    </div>
                                </div>
                                <div className="flex shrink-0 items-center gap-1.5">
                                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${badgeClass}`}>
                                        {STATUS_LABEL[d.status]}
                                    </span>
                                    {nextInstallment && (
                                        <button
                                            onClick={() => handleAddToCalendar(d, nextInstallment.due_date)}
                                            className="p-1 text-text-soft hover:text-text"
                                            title="Agregar próxima cuota a Google Calendar"
                                        >
                                            <CalendarIcon />
                                        </button>
                                    )}
                                    <button onClick={() => setModalDebt(d)} className="p-1 text-text-soft hover:text-text" title="Editar">
                                        <PencilIcon />
                                    </button>
                                    <button onClick={() => setConfirmDeleteId(d.id)} className="p-1 text-text-soft hover:text-negative" title="Eliminar">
                                        <XIcon />
                                    </button>
                                </div>
                            </div>
                            {addedId === d.id && (
                                <p className="mb-2 flex items-center gap-1 text-[11px] text-positive">
                                    <CheckIcon className="h-3 w-3" /> Agregado a tu calendario &quot;Nexo - Pagos&quot;
                                </p>
                            )}
                            {errorState?.id === d.id && (
                                <p className="mb-2 text-[11px] text-negative">{errorState.message}</p>
                            )}
                            <div className="mb-2.5 flex flex-wrap gap-4 font-mono text-xs text-text-soft">
                                <span>Total <b className="text-text">{fmt(d.total_amount)}</b></span>
                                <span>Restante <b className="text-text">{fmt(remaining)}</b></span>
                                <span>Próxima cuota <b className="text-text">{nextInstallment ? fmt(nextInstallment.amount) : '—'}</b></span>
                                <span>Vence <b className="text-text">{d.due_date ?? 'Sin fecha límite'}</b></span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {d.installments.map((i, idx) => {
                                    const canUndo = i.paid && idx === lastPaidIdx;
                                    return (
                                        <button
                                            key={i.id}
                                            disabled={i.paid ? !canUndo : idx !== nextIdx}
                                            onClick={() =>
                                                i.paid
                                                    ? setConfirmUnpay({ debtId: d.id, installmentId: i.id, number: i.number })
                                                    : setConfirmPay({ debtId: d.id, installmentId: i.id, number: i.number })
                                            }
                                            title={
                                                canUndo
                                                    ? `Deshacer cuota ${i.number} · ${fmt(i.amount)}`
                                                    : `Cuota ${i.number} · ${fmt(i.amount)} · vence ${i.due_date}`
                                            }
                                            className={`flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-bold ${i.paid
                                                    ? canUndo
                                                        ? 'cursor-pointer border-positive bg-positive text-surface'
                                                        : 'border-positive bg-positive text-surface'
                                                    : idx === nextIdx
                                                        ? 'cursor-pointer border-primary bg-primary text-surface'
                                                        : 'border-border text-text-soft'
                                                }`}
                                        >
                                            {i.paid ? <CheckIcon className="h-3.5 w-3.5" /> : i.number}
                                        </button>
                                    );
                                })}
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
            {confirmDeleteId && (
                <ConfirmModal
                    message="¿Eliminar esta deuda?"
                    onConfirm={() => handleDelete(confirmDeleteId)}
                    onCancel={() => setConfirmDeleteId(null)}
                />
            )}
            {confirmPay && (
                <ConfirmModal
                    message={`¿Marcar la cuota ${confirmPay.number} como pagada y registrar el gasto?`}
                    confirmLabel="Marcar como pagada"
                    danger={false}
                    onConfirm={handlePay}
                    onCancel={() => setConfirmPay(null)}
                />
            )}
            {confirmUnpay && (
                <ConfirmModal
                    message={`¿Deshacer el pago de la cuota ${confirmUnpay.number}? Se borra el gasto y el dinero vuelve a tu cuenta.`}
                    confirmLabel="Deshacer pago"
                    onConfirm={handleUnpay}
                    onCancel={() => setConfirmUnpay(null)}
                />
            )}
        </div>
    );
}