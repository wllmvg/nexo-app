'use client';

import { useMemo, useState } from 'react';
import { DebtModal } from './DebtModal';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { deleteDebt, payInstallment, unpayInstallment } from '@/lib/actions/debts';
import { addToGoogleCalendar } from '@/lib/actions/google';
import { formatCurrency } from '@/lib/format';
import { PencilIcon, XIcon, CheckIcon, CalendarIcon, Undo2Icon, PlusIcon, ClockIcon, AlertTriangleIcon, ChevronRightIcon, ChevronLeftIcon } from '@/components/icons';
import type { Account, Profile } from '@/lib/database.types';
import type { DebtWithInstallments } from '@/lib/data/debts';

const parse = (d: string) => new Date(`${d.slice(0, 10)}T00:00:00`);
const shortDate = (d: string) => parse(d).toLocaleDateString('es', { day: 'numeric', month: 'short' }).replace('.', '');
const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

// El color solo dice urgencia: rojo vencida, ámbar en 7 días o menos, neutro lo demás.
function dueState(date: string, today: Date) {
    const days = Math.round((parse(date).getTime() - today.getTime()) / 864e5);
    if (days < 0) return { level: 2, tone: 'text-negative', ink: 'var(--negative)', Icon: AlertTriangleIcon, label: `Vencida hace ${-days} d` };
    const label = days === 0 ? 'Vence hoy' : `Vence en ${days} d`;
    if (days <= 7) return { level: 1, tone: 'text-warning', ink: 'var(--warning)', Icon: ClockIcon, label };
    return { level: 0, tone: 'text-text-soft', ink: 'var(--text-soft)', Icon: CalendarIcon, label };
}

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
    const [monthOffset, setMonthOffset] = useState(0);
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

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const info = (d: DebtWithInstallments) => {
        const paid = d.installments.filter((i) => i.paid);
        const remaining = Math.max(0, Math.round((d.total_amount - paid.reduce((s, i) => s + i.amount, 0)) * 100) / 100);
        const nextIdx = d.installments.findIndex((i) => !i.paid);
        // Solo la cuota pagada MÁS RECIENTE se puede deshacer (ver updateDebt).
        const lastPaidIdx = paid.length === 0 ? -1 : nextIdx === -1 ? d.installments.length - 1 : nextIdx - 1;
        return { remaining, next: d.installments[nextIdx], lastPaid: d.installments[lastPaidIdx] };
    };
    const active = debts.filter((d) => d.status !== 'pagada');
    const owed = active.reduce((s, d) => s + info(d).remaining, 0);
    // Primero lo que vence antes.
    const nextDate = (d: DebtWithInstallments) => info(d).next?.due_date ?? '9999';
    const sorted = [...filtered].sort((x, y) => nextDate(x).localeCompare(nextDate(y)));

    // Calendario del mes elegido con todas las cuotas sin pagar.
    const shownMonth = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
    const year = shownMonth.getFullYear();
    const month = shownMonth.getMonth();
    const blanks = (new Date(year, month, 1).getDay() + 6) % 7;
    const days = new Date(year, month + 1, 0).getDate();
    const due = new Map<number, { text: string[]; level: number; ink: string }>();
    for (const d of active) {
        for (const i of d.installments) {
            const date = parse(i.due_date);
            if (i.paid || date.getFullYear() !== year || date.getMonth() !== month) continue;
            const st = dueState(i.due_date, today);
            const cur = due.get(date.getDate()) ?? { text: [], level: -1, ink: '' };
            cur.text.push(`${d.title}: ${fmt(i.amount)}`);
            if (st.level > cur.level) Object.assign(cur, { level: st.level, ink: st.ink });
            due.set(date.getDate(), cur);
        }
    }
    const iconBtn = 'grid h-10 w-10 place-items-center rounded-sm text-text-soft hover:bg-surface-alt';

    return (
        <div>
            <div className="mb-6 flex items-center justify-between gap-3">
                <div>
                    <h1 className="font-display text-2xl font-semibold">Deudas</h1>
                    <p className="text-sm text-text-soft">
                        {active.length > 0
                            ? `Debes ${fmt(owed)} en ${active.length} ${active.length === 1 ? 'deuda' : 'deudas'}`
                            : 'Lo que debes, a quién y cómo lo estás pagando'}
                    </p>
                </div>
                <button onClick={() => setModalDebt('new')} className="btn-primary shrink-0 px-4 py-2.5 text-sm">
                    <PlusIcon className="mr-1.5 inline h-4 w-4 align-[-3px]" />Nueva deuda
                </button>
            </div>

            <div className="mb-5 flex max-w-xs gap-2 rounded-sm bg-surface-alt p-1">
                {(['activas', 'pagadas'] as const).map((v) => (
                    <button
                        key={v}
                        onClick={() => setFilter(v)}
                        className={`flex-1 rounded-sm py-2 text-sm font-semibold capitalize ${filter === v ? 'bg-primary text-surface' : 'text-text-soft'}`}
                    >
                        {v}
                    </button>
                ))}
            </div>

            <div className={filter === 'activas' ? 'grid items-start gap-4 lg:grid-cols-[minmax(280px,360px)_1fr]' : ''}>
                {filter === 'activas' && (
                    <section className="w-full max-w-md rounded border border-border bg-surface p-3 shadow lg:max-w-none" aria-label="Calendario de pagos">
                        <div className="mb-2 flex items-center justify-between gap-2">
                            <button type="button" onClick={() => setMonthOffset((m) => m - 1)} className={iconBtn} title="Mes anterior" aria-label="Mes anterior">
                                <ChevronLeftIcon />
                            </button>
                            <h2 className="font-bold first-letter:uppercase" aria-live="polite">
                                {shownMonth.toLocaleDateString('es', { month: 'long', year: 'numeric' })}
                            </h2>
                            <button type="button" onClick={() => setMonthOffset((m) => m + 1)} className={iconBtn} title="Mes siguiente" aria-label="Mes siguiente">
                                <ChevronRightIcon />
                            </button>
                        </div>
                        <div className="grid grid-cols-7 gap-1 text-center text-sm">
                            {WEEKDAYS.map((w, i) => (
                                <span key={i} className="text-xs font-bold text-text-soft">{w}</span>
                            ))}
                            {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
                            {Array.from({ length: days }, (_, i) => {
                                const day = i + 1;
                                const mark = due.get(day);
                                return (
                                    <span
                                        key={day}
                                        title={mark?.text.join(' · ')}
                                        aria-label={mark ? `${day}, pagas ${mark.text.join(', ')}` : undefined}
                                        className={`grid min-h-[38px] place-items-center rounded-sm border-2 ${mark ? 'font-extrabold' : 'border-transparent'} ${monthOffset === 0 && day === today.getDate() ? 'font-extrabold underline underline-offset-4' : ''}`}
                                        style={mark ? { borderColor: mark.ink, color: mark.ink, background: `color-mix(in srgb, ${mark.ink} 14%, var(--surface))` } : undefined}
                                    >
                                        {day}
                                    </span>
                                );
                            })}
                        </div>
                    </section>
                )}

                {sorted.length === 0 ? (
                    <p className="rounded bg-surface border border-border p-8 text-center text-sm text-text-soft">
                        {filter === 'pagadas' ? 'Aún no has terminado de pagar ninguna deuda.' : 'No tienes deudas activas.'}
                    </p>
                ) : (
                    <div className="min-w-0 divide-y divide-border rounded border border-border bg-surface shadow">
                        {sorted.map((d, index) => {
                            const { remaining, next, lastPaid } = info(d);
                            const st = next ? dueState(next.due_date, today) : null;
                            return (
                                <details key={d.id} className="group" open={index === 0}>
                                    <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
                                        <div className="min-w-0 flex-1">
                                            <div className="truncate font-bold">{d.title}</div>
                                            {st && next ? (
                                                <div className={`flex flex-wrap items-center gap-1.5 text-[13px] font-bold ${st.tone}`}>
                                                    <st.Icon className="h-4 w-4" /> {st.label}
                                                    <span className="font-normal text-text-soft">· cuota {next.number} de {d.installments.length}</span>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-1.5 text-[13px] font-bold text-text-soft"><CheckIcon className="h-4 w-4" /> Pagada</div>
                                            )}
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <div className="font-mono font-bold">{fmt(next ? next.amount : d.total_amount)}</div>
                                            <div className="text-xs text-text-soft">{next ? `faltan ${fmt(remaining)}` : 'total'}</div>
                                        </div>
                                        <ChevronRightIcon className="h-4 w-4 shrink-0 transition-transform group-open:rotate-90" />
                                    </summary>
                                    <div className="px-4 pb-3">
                                        <p className="mb-2 text-xs text-text-soft">
                                            {[d.creditor, d.description, `total ${fmt(d.total_amount)}`, d.due_date && `vence ${d.due_date}`].filter(Boolean).join(' · ')}
                                        </p>
                                        <ul>
                                            {d.installments.map((i) => (
                                                <li key={i.id} className={`flex min-h-10 items-center justify-between gap-2 border-t border-border text-sm ${i.paid ? 'text-text-soft' : ''}`}>
                                                    <span>Cuota {i.number} · {shortDate(i.due_date)}</span>
                                                    <span className="flex items-center gap-2">
                                                        {i.paid && 'Pagada'}
                                                        <b className="font-mono">{fmt(i.amount)}</b>
                                                        {i.id === lastPaid?.id && (
                                                            <button onClick={() => setConfirmUnpay({ debtId: d.id, installmentId: i.id, number: i.number })} className={iconBtn} title={`Deshacer cuota ${i.number}`} aria-label={`Deshacer cuota ${i.number}`}>
                                                                <Undo2Icon />
                                                            </button>
                                                        )}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                                            {next ? (
                                                <button onClick={() => setConfirmPay({ debtId: d.id, installmentId: next.id, number: next.number })} className="btn-primary flex min-h-10 items-center gap-1.5 px-4 text-sm">
                                                    <CheckIcon className="h-4 w-4" /> Pagar cuota {next.number}
                                                </button>
                                            ) : <span />}
                                            <div className="flex">
                                                {next && (
                                                    <button onClick={() => handleAddToCalendar(d, next.due_date)} className={iconBtn} title="Agregar próxima cuota a Google Calendar" aria-label="Agregar próxima cuota a Google Calendar">
                                                        <CalendarIcon />
                                                    </button>
                                                )}
                                                <button onClick={() => setModalDebt(d)} className={iconBtn} title="Editar" aria-label="Editar">
                                                    <PencilIcon />
                                                </button>
                                                <button onClick={() => setConfirmDeleteId(d.id)} className={`${iconBtn} hover:text-negative`} title="Eliminar" aria-label="Eliminar">
                                                    <XIcon />
                                                </button>
                                            </div>
                                        </div>
                                        {addedId === d.id && (
                                            <p className="mt-2 flex items-center gap-1 text-xs text-positive">
                                                <CheckIcon className="h-3 w-3" /> Agregado a tu calendario &quot;Nexo - Pagos&quot;
                                            </p>
                                        )}
                                        {errorState?.id === d.id && <p className="mt-2 text-xs text-negative">{errorState.message}</p>}
                                    </div>
                                </details>
                            );
                        })}
                    </div>
                )}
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