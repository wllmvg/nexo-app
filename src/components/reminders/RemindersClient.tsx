'use client';

import { useMemo, useState } from 'react';
import { ReminderModal } from './ReminderModal';
import { PayReminderModal } from './PayReminderModal';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { deleteReminder, unpayReminder } from '@/lib/actions/reminders';
import { addToGoogleCalendar } from '@/lib/actions/google';
import { reminderStatus, todayISO } from '@/lib/reminders-utils';
import { formatCurrency } from '@/lib/format';
import { PencilIcon, XIcon, CheckIcon, CalendarIcon, PlusIcon, MoreIcon } from '@/components/icons';
import type { Account, PaymentReminder, Profile } from '@/lib/database.types';
import type { ReminderWithScope } from '@/lib/data/reminders';

export function RemindersClient({
    reminders,
    accounts,
    profile,
}: {
    reminders: ReminderWithScope[];
    accounts: Account[];
    profile: Profile;
}) {
    const [modalReminder, setModalReminder] = useState<ReminderWithScope | null | 'new'>(null);
    const [payingReminder, setPayingReminder] = useState<PaymentReminder | null>(null);
    const [addedId, setAddedId] = useState<string | null>(null);
    const [errorState, setErrorState] = useState<{ id: string; message: string } | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const [confirmUnpayId, setConfirmUnpayId] = useState<string | null>(null);
    const [menuId, setMenuId] = useState<string | null>(null);
    const fmt = (n: number) => formatCurrency(n, profile);

    // Siempre se ven TODOS los pagos recurrentes, no solo los que están por
    // vencer — antes se ocultaba cualquiera a más de reminder_days_before
    // días, así que la mayor parte del mes la lista aparecía vacía aunque
    // hubiera pagos configurados. reminder_days_before sigue usándose para
    // decidir cuándo avisar en la campana de notificaciones (ver
    // lib/data/notifications.ts), no para esconder nada acá.
    const sorted = useMemo(
        () => [...reminders].sort((a, b) => reminderStatus(a).iso.localeCompare(reminderStatus(b).iso)),
        [reminders]
    );

    async function handleDelete(id: string) {
        await deleteReminder(id);
        setConfirmDeleteId(null);
    }

    async function handleUnpay(id: string) {
        const res = await unpayReminder(id);
        setConfirmUnpayId(null);
        if (res.error) setErrorState({ id, message: res.error });
    }

    async function handleAddToCalendar(r: ReminderWithScope) {
        if (!profile.google_refresh_token) {
            window.location.href = '/api/google/connect';
            return;
        }
        const status = reminderStatus(r);
        const res = await addToGoogleCalendar({
            title: r.name,
            description: `${fmt(-r.amount)} · ${r.category}`,
            date: status.iso,
            monthly: r.frequency === 'mensual',
        });
        if (res.error) { setErrorState({ id: r.id, message: res.error }); return; }
        setAddedId(r.id);
        setTimeout(() => setAddedId(null), 2000);
    }

    // Totales del mes: lo que cae en este mes más lo vencido sin pagar.
    const today = todayISO();
    const thisMonth = sorted
        .map((r) => ({ amount: Number(r.amount), ...reminderStatus(r) }))
        .filter((r) => r.iso.startsWith(today.slice(0, 7)) || (!r.paid && r.iso < today));
    const total = thisMonth.reduce((sum, r) => sum + r.amount, 0);
    const paidTotal = thisMonth.filter((r) => r.paid).reduce((sum, r) => sum + r.amount, 0);

    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="font-display text-2xl font-semibold">Pagos recurrentes</h1>
                    <p className="text-sm text-text-soft">Suscripciones, recibos y pagos que se repiten</p>
                </div>
                <button
                    onClick={() => setModalReminder('new')}
                    className="btn-primary px-4 py-2.5 text-sm"
                >
                    <PlusIcon className="mr-1.5 inline h-4 w-4 align-[-3px]" />Nuevo pago recurrente
                </button>
            </div>

            {sorted.length === 0 && (
                <p className="rounded bg-surface border border-border p-8 text-center text-sm text-text-soft">
                    Aún no tienes pagos recurrentes.
                </p>
            )}

            {sorted.length > 0 && (
                <div className="mx-auto max-w-2xl">
                    <div className="mb-4 rounded-[20px] bg-primary p-5 text-surface shadow">
                        <div className="font-bold">Te falta pagar este mes</div>
                        <div className="font-display text-4xl font-extrabold tracking-tight">{fmt(total - paidTotal)}</div>
                        <div className="my-2 h-2.5 overflow-hidden rounded-full bg-surface/30">
                            <div className="h-full bg-surface" style={{ width: `${total > 0 ? (paidTotal / total) * 100 : 0}%` }} />
                        </div>
                        <div className="text-xs">Pagaste {fmt(paidTotal)} de {fmt(total)}</div>
                    </div>

                    <ul className="divide-y divide-border rounded border border-border bg-surface px-3 shadow">
                        {sorted.map((r) => {
                            const status = reminderStatus(r);
                            const days = status.daysUntil;
                            const [, month, day] = status.iso.split('-').map(Number);
                            const due = status.paid
                                ? 'Pagado'
                                : days < 0
                                    ? `Vencido hace ${-days} día(s)`
                                    : days === 0
                                        ? 'Vence hoy'
                                        : `Vence el ${day}/${month} · en ${days} día(s)`;
                            const tone = status.paid
                                ? 'text-text-soft'
                                : days < 0
                                    ? 'font-bold text-negative'
                                    : days <= r.reminder_days_before
                                        ? 'font-bold text-warning'
                                        : 'text-text-soft';
                            const action = 'flex min-h-10 items-center gap-1.5 rounded-sm bg-surface-alt px-3 text-xs font-semibold';
                            return (
                                <li key={r.id} className="py-3">
                                    <div className="flex items-center gap-2.5">
                                        <button
                                            onClick={() => (status.paid ? setConfirmUnpayId(r.id) : setPayingReminder(r))}
                                            className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 ${status.paid ? 'border-primary bg-primary text-surface' : 'border-text-soft hover:border-primary'}`}
                                            aria-label={status.paid ? `Deshacer pago de ${r.name}` : `Marcar ${r.name} como pagado`}
                                            title={status.paid ? 'Deshacer pago' : 'Marcar como pagado'}
                                        >
                                            {status.paid && <CheckIcon className="h-5 w-5" />}
                                        </button>
                                        <div className="min-w-0 flex-1">
                                            <div className={`break-words font-semibold ${status.paid ? 'text-text-soft line-through' : ''}`}>{r.name}</div>
                                            <div className={`text-xs ${tone}`}>{due}</div>
                                            <div className="text-xs text-text-soft">
                                                {r.category} · {r.frequency === 'mensual' ? 'Mensual' : 'Pago único'}
                                                {r.scope === 'pareja' && ' · Pareja'}
                                            </div>
                                        </div>
                                        <span className={`font-mono text-sm font-bold ${status.paid ? 'text-text-soft' : ''}`}>{fmt(Number(r.amount))}</span>
                                        <button
                                            onClick={() => setMenuId(menuId === r.id ? null : r.id)}
                                            className="grid h-10 w-8 shrink-0 place-items-center rounded-sm text-text-soft hover:bg-surface-alt"
                                            aria-expanded={menuId === r.id}
                                            aria-label={`Opciones de ${r.name}`}
                                        >
                                            <MoreIcon />
                                        </button>
                                    </div>
                                    {menuId === r.id && (
                                        <div className="mt-2 flex flex-wrap justify-end gap-2">
                                            <button onClick={() => setModalReminder(r)} className={action}>
                                                <PencilIcon className="h-3.5 w-3.5" /> Editar
                                            </button>
                                            {!status.paid && (
                                                <button onClick={() => handleAddToCalendar(r)} className={action}>
                                                    <CalendarIcon className="h-3.5 w-3.5" /> Google Calendar
                                                </button>
                                            )}
                                            <button onClick={() => setConfirmDeleteId(r.id)} className={`${action} text-negative`}>
                                                <XIcon className="h-3.5 w-3.5" /> Eliminar
                                            </button>
                                        </div>
                                    )}
                                    {addedId === r.id && (
                                        <p role="status" className="mt-1.5 text-xs text-positive">Agregado a tu calendario &quot;Nexo - Pagos&quot;</p>
                                    )}
                                    {errorState?.id === r.id && <p role="alert" className="mt-1.5 text-xs text-negative">{errorState.message}</p>}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}

            {modalReminder !== null && (
                <ReminderModal
                    reminder={modalReminder === 'new' ? null : modalReminder}
                    accounts={accounts}
                    onClose={() => setModalReminder(null)}
                />
            )}
            {payingReminder && (
                <PayReminderModal reminder={payingReminder} accounts={accounts} onClose={() => setPayingReminder(null)} />
            )}
            {confirmDeleteId && (
                <ConfirmModal
                    message="¿Eliminar este pago recurrente?"
                    onConfirm={() => handleDelete(confirmDeleteId)}
                    onCancel={() => setConfirmDeleteId(null)}
                />
            )}
            {confirmUnpayId && (
                <ConfirmModal
                    message="¿Deshacer este pago? Se borra la transacción y el dinero vuelve a tu cuenta."
                    confirmLabel="Deshacer pago"
                    onConfirm={() => handleUnpay(confirmUnpayId)}
                    onCancel={() => setConfirmUnpayId(null)}
                />
            )}
        </div>
    );
}