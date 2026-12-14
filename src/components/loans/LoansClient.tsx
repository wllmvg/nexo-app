'use client';

import { useMemo, useState } from 'react';
import { LoanModal } from './LoanModal';
import { PayLoanModal } from './PayLoanModal';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { deleteLoan, unpayLoan } from '@/lib/actions/loans';
import { formatCurrency } from '@/lib/format';
import { PencilIcon, XIcon, CheckIcon, Undo2Icon, PlusIcon, ClockIcon, CalendarIcon, AlertTriangleIcon } from '@/components/icons';
import type { Account, Loan, Profile } from '@/lib/database.types';

const AVATARS = ['#3b5bdb', '#0f7b55', '#7c3aed', '#c2253f', '#c2700a', '#0e7490'];
const avatarColor = (n: string) => AVATARS[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATARS.length]!;
const initials = (n: string) =>
    n.split(' ').filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
const parse = (d: string) => new Date(`${d.slice(0, 10)}T00:00:00`);
const shortDate = (d: string) => parse(d).toLocaleDateString('es', { day: 'numeric', month: 'short' }).replace('.', '');

// Estado por fecha límite: el color y el icono lo llevan, no solo el texto.
function loanState(l: Loan) {
    if (l.status === 'pagado') return { tone: 'text-positive', Icon: CheckIcon, label: 'Pagado' };
    if (!l.due_date) return { tone: 'text-primary', Icon: ClockIcon, label: 'Sin fecha límite' };
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = Math.round((parse(l.due_date).getTime() - today.getTime()) / 864e5);
    if (days < 0) return { tone: 'text-negative', Icon: AlertTriangleIcon, label: `Vencido hace ${-days} d` };
    if (days <= 7) return { tone: 'text-warning', Icon: ClockIcon, label: days === 0 ? 'Vence hoy' : `Vence en ${days} d` };
    return { tone: 'text-primary', Icon: CalendarIcon, label: `Vence en ${days} d` };
}

function Row({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex justify-between gap-2">
            <dt className="text-text-soft">{label}</dt>
            <dd className="font-semibold">{value}</dd>
        </div>
    );
}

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

    const active = useMemo(() => loans.filter((l) => l.status !== 'pagado'), [loans]);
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
                    <p className="text-sm text-text-soft">
                        {active.length > 0
                            ? `Te deben ${fmt(active.reduce((t, l) => t + l.amount - l.paid_amount, 0))} entre ${active.length} ${active.length === 1 ? 'persona' : 'personas'}`
                            : 'Dinero que prestaste y aún no te han devuelto'}
                    </p>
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((l) => {
                    const st = loanState(l);
                    const pending = l.status === 'pagado' ? l.amount : l.amount - l.paid_amount;
                    return (
                        <article
                            key={l.id}
                            className="relative flex flex-col gap-3 rounded border border-border p-[18px] pb-3.5 shadow"
                            style={{ background: 'color-mix(in srgb, var(--warning) 6%, var(--surface))' }}
                        >
                            {l.status === 'pagado' && (
                                <span className="absolute right-4 top-3.5 -rotate-[8deg] rounded-sm border-2 border-positive px-2.5 text-[15px] font-extrabold uppercase tracking-widest text-positive">
                                    Pagado
                                </span>
                            )}
                            <div className="flex items-center gap-3">
                                <div
                                    className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-base font-extrabold text-white"
                                    style={{ background: avatarColor(l.borrower) }}
                                    aria-hidden
                                >
                                    {initials(l.borrower)}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="truncate text-[17px] font-extrabold leading-tight">{l.borrower}</div>
                                    <div className="truncate text-xs text-text-soft">{l.description || 'Sin descripción'}</div>
                                </div>
                            </div>
                            <dl className="grid gap-1.5 text-sm">
                                <Row label="Prestado el" value={shortDate(l.date_lent)} />
                                {l.account_id && <Row label="Salió de" value={accounts.find((a) => a.id === l.account_id)?.name ?? 'Cuenta eliminada'} />}
                                <Row label="Abonado" value={`${fmt(l.paid_amount)} de ${fmt(l.amount)}`} />
                                <Row label="Fecha límite" value={l.due_date ? shortDate(l.due_date) : 'Sin fecha'} />
                            </dl>
                            {/* perforación del pagaré */}
                            <div className="relative -mx-[18px] border-t-2 border-dashed border-border">
                                <span className="absolute -left-[11px] -top-[11px] h-5 w-5 rounded-full border border-border" style={{ background: 'var(--bg)' }} />
                                <span className="absolute -right-[11px] -top-[11px] h-5 w-5 rounded-full border border-border" style={{ background: 'var(--bg)' }} />
                            </div>
                            <div className="flex items-baseline justify-between gap-2">
                                <span className="font-bold">{l.status === 'pagado' ? 'Cobrado' : 'Por cobrar'}</span>
                                <span className={`font-mono text-[26px] font-extrabold tracking-tight ${st.tone}`}>{fmt(pending)}</span>
                            </div>
                            <div className={`flex items-center gap-1.5 text-[13px] font-bold ${st.tone}`}>
                                <st.Icon className="h-4 w-4" /> {st.label}
                            </div>
                            <div className="flex items-center gap-1">
                                {l.status === 'pagado' ? (
                                    <button
                                        onClick={() => setConfirmUnpayId(l.id)}
                                        className="flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-sm bg-surface-alt text-sm font-semibold text-primary"
                                    >
                                        <Undo2Icon className="h-4 w-4" /> Deshacer pago
                                    </button>
                                ) : (
                                    <button onClick={() => setPayingLoan(l)} className="btn-primary flex min-h-10 flex-1 items-center justify-center gap-1.5 text-sm">
                                        <CheckIcon className="h-4 w-4" /> Abonar o pagar
                                    </button>
                                )}
                                {l.status !== 'pagado' && l.paid_amount > 0 && (
                                    <button onClick={() => setConfirmUnpayId(l.id)} className="grid h-10 w-10 place-items-center rounded-sm text-text-soft hover:bg-surface-alt hover:text-text" title="Deshacer abonos" aria-label="Deshacer abonos">
                                        <Undo2Icon />
                                    </button>
                                )}
                                <button onClick={() => setModalLoan(l)} className="grid h-10 w-10 place-items-center rounded-sm text-text-soft hover:bg-surface-alt hover:text-text" title="Editar" aria-label="Editar">
                                    <PencilIcon />
                                </button>
                                <button onClick={() => setConfirmDeleteId(l.id)} className="grid h-10 w-10 place-items-center rounded-sm text-text-soft hover:bg-surface-alt hover:text-negative" title="Eliminar" aria-label="Eliminar">
                                    <XIcon />
                                </button>
                            </div>
                        </article>
                    );
                })}
            </div>

            {modalLoan !== null && (
                <LoanModal loan={modalLoan === 'new' ? null : modalLoan} accounts={accounts} fmt={fmt} onClose={() => setModalLoan(null)} />
            )}
            {payingLoan && (
                <PayLoanModal loan={payingLoan} accounts={accounts} fmt={fmt} onClose={() => setPayingLoan(null)} />
            )}
            {confirmDeleteId && (
                <ConfirmModal
                    message={loans.some((l) => l.id === confirmDeleteId && l.account_id && l.status !== 'pagado')
                        ? '¿Eliminar este préstamo? Se borran sus movimientos y los saldos quedan como antes de prestar.'
                        : '¿Eliminar este préstamo?'}
                    onConfirm={() => handleDelete(confirmDeleteId)}
                    onCancel={() => setConfirmDeleteId(null)}
                />
            )}
            {confirmUnpayId && (
                <ConfirmModal
                    message="¿Deshacer lo que te han pagado de este préstamo? Se borran todos sus ingresos y el dinero sale de las cuentas donde entró."
                    confirmLabel="Deshacer pago"
                    onConfirm={() => handleUnpay(confirmUnpayId)}
                    onCancel={() => setConfirmUnpayId(null)}
                />
            )}
        </div>
    );
}
