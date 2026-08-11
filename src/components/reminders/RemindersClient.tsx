'use client';

import { useMemo, useState } from 'react';
import { ReminderModal } from './ReminderModal';
import { PayReminderModal } from './PayReminderModal';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { deleteReminder, unpayReminder } from '@/lib/actions/reminders';
import { addToGoogleCalendar } from '@/lib/actions/google';
import { reminderStatus } from '@/lib/reminders-utils';
import { formatCurrency } from '@/lib/format';
import { PencilIcon, XIcon, CheckIcon, AlertTriangleIcon, ClockIcon, Undo2Icon, CalendarIcon, EmojiOrIcon, CATEGORY_ICON_MAP } from '@/components/icons';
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

    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="font-display text-2xl font-semibold">Pagos recurrentes</h1>
                    <p className="text-sm text-text-soft">Suscripciones, recibos y pagos que se repiten</p>
                </div>
                <button
                    onClick={() => setModalReminder('new')}
                    className="rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-surface"
                >
                    + Nuevo pago recurrente
                </button>
            </div>

            {sorted.length === 0 && (
                <p className="rounded bg-surface border border-border p-8 text-center text-sm text-text-soft">
                    Aún no tienes pagos recurrentes.
                </p>
            )}

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {sorted.map((r) => {
                    const status = reminderStatus(r);
                    const soon = !status.paid && status.daysUntil <= r.reminder_days_before;
                    const dueLabel = status.paid
                        ? 'Pagado'
                        : status.daysUntil < 0
                            ? `Vencido hace ${Math.abs(status.daysUntil)} día(s)`
                            : status.daysUntil === 0
                                ? 'Vence hoy'
                                : `Vence en ${status.daysUntil} día(s)`;
                    return (
                        <div
                            key={r.id}
                            className={`rounded border p-4 shadow ${status.paid ? 'border-positive/40 bg-positive/5' : 'border-border bg-surface'}`}
                        >
                            <div className="mb-2 flex items-start justify-between gap-2">
                                <div>
                                    <div className="text-[14.5px] font-semibold">{r.name}</div>
                                    <div className="flex items-center gap-1 text-xs text-text-soft">
                                        {r.frequency === 'mensual' ? 'Mensual' : 'Pago único'} · <EmojiOrIcon value={r.category} map={CATEGORY_ICON_MAP} className="h-3 w-3 shrink-0" /> {r.category}
                                    </div>
                                </div>
                                <div className="flex shrink-0 items-center gap-1">
                                    {status.paid ? (
                                        <span className="flex items-center gap-1 rounded-full bg-positive px-2 py-0.5 text-[10px] font-bold text-white">
                                            <CheckIcon className="h-3 w-3" /> Pagado
                                        </span>
                                    ) : status.daysUntil < 0 ? (
                                        <span className="flex items-center gap-1 rounded-full bg-negative px-2 py-0.5 text-[10px] font-bold text-white">
                                            <AlertTriangleIcon className="h-3 w-3" /> Vencido
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-1 rounded-full border border-border bg-surface-alt px-2 py-0.5 text-[10px] font-bold text-text-soft">
                                            <ClockIcon className="h-3 w-3" /> Por pagar
                                        </span>
                                    )}
                                    {r.scope === 'pareja' && (
                                        <span className="rounded-full border border-border bg-surface-alt px-2 py-0.5 text-[10px] font-bold text-text-soft">
                                            Pareja
                                        </span>
                                    )}
                                    <button onClick={() => setModalReminder(r)} className="p-1 text-text-soft hover:text-text" title="Editar">
                                        <PencilIcon />
                                    </button>
                                    <button onClick={() => setConfirmDeleteId(r.id)} className="p-1 text-text-soft hover:text-negative" title="Eliminar">
                                        <XIcon />
                                    </button>
                                </div>
                            </div>
                            <div className="mb-2 flex items-baseline justify-between">
                                <span className="font-mono text-[15.5px] font-bold">{fmt(-r.amount)}</span>
                                <span className={`text-xs ${soon ? 'font-bold text-negative' : 'text-text-soft'}`}>{dueLabel}</span>
                            </div>
                            {errorState?.id === r.id && (
                                <p className="mb-1.5 text-[11px] text-negative">{errorState.message}</p>
                            )}
                            {status.paid ? (
                                <button
                                    onClick={() => setConfirmUnpayId(r.id)}
                                    className="flex w-full items-center justify-center gap-1.5 rounded-sm bg-surface-alt py-2 text-xs font-semibold text-text-soft"
                                >
                                    <Undo2Icon className="h-3.5 w-3.5" /> Deshacer pago
                                </button>
                            ) : (
                                <div>
                                    <div className="flex gap-1.5">
                                        <button
                                            onClick={() => setPayingReminder(r)}
                                            className="flex-1 rounded-sm bg-primary py-2 text-xs font-semibold text-surface"
                                        >
                                            Marcar como pagado
                                        </button>
                                        <button
                                            onClick={() => handleAddToCalendar(r)}
                                            className="rounded-sm bg-surface-alt px-3 text-text-soft hover:text-text"
                                            title="Agregar a Google Calendar"
                                        >
                                            <CalendarIcon className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                    {addedId === r.id && (
                                        <p className="mt-1.5 flex items-center gap-1 text-[11px] text-positive">
                                            <CheckIcon className="h-3 w-3" /> Agregado a tu calendario &quot;Nexo - Pagos&quot;
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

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