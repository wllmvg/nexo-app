'use client';

import { useMemo, useState } from 'react';
import { ReminderModal } from './ReminderModal';
import { PayReminderModal } from './PayReminderModal';
import { deleteReminder } from '@/lib/actions/reminders';
import { reminderStatus } from '@/lib/reminders-utils';
import { formatCurrency } from '@/lib/format';
import { PencilIcon, XIcon, CheckIcon, EmojiOrIcon, CATEGORY_ICON_MAP } from '@/components/icons';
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
    const [filter, setFilter] = useState<'activos' | 'pagados'>('activos');
    const fmt = (n: number) => formatCurrency(n, profile);

    // "Activos" no muestra todo lo no pagado — solo lo que ya entró en su
    // propia ventana de aviso, igual criterio que en el prototipo (evita que
    // algo que vence en 40 días aparezca ahí apenas se regenera el mes que
    // viene, que era justo el ruido que se quería evitar).
    const filtered = useMemo(() => {
        return reminders.filter((r) => {
            const status = reminderStatus(r);
            if (filter === 'pagados') return status.paid;
            return !status.paid && status.daysUntil <= r.reminder_days_before;
        });
    }, [reminders, filter]);

    const sorted = useMemo(
        () => [...filtered].sort((a, b) => reminderStatus(a).iso.localeCompare(reminderStatus(b).iso)),
        [filtered]
    );

    async function handleDelete(id: string) {
        if (!confirm('¿Eliminar este pago recurrente?')) return;
        await deleteReminder(id);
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

            {sorted.length === 0 && (
                <p className="rounded bg-surface border border-border p-8 text-center text-sm text-text-soft">
                    {filter === 'pagados'
                        ? 'Ningún pago recurrente está pagado en su período actual todavía.'
                        : 'No tienes pagos recurrentes por vencer pronto — reaparecen aquí cuando entren en su ventana de aviso.'}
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
                                    {status.paid && (
                                        <span className="flex items-center gap-1 rounded-full bg-positive px-2 py-0.5 text-[10px] font-bold text-white">
                                            <CheckIcon className="h-3 w-3" /> Pagado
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
                                    <button onClick={() => handleDelete(r.id)} className="p-1 text-text-soft hover:text-negative" title="Eliminar">
                                        <XIcon />
                                    </button>
                                </div>
                            </div>
                            <div className="mb-2 flex items-baseline justify-between">
                                <span className="font-mono text-[15.5px] font-bold">{fmt(-r.amount)}</span>
                                <span className={`text-xs ${soon ? 'font-bold text-negative' : 'text-text-soft'}`}>{dueLabel}</span>
                            </div>
                            {!status.paid && (
                                <button
                                    onClick={() => setPayingReminder(r)}
                                    className="w-full rounded-sm bg-primary py-2 text-xs font-semibold text-surface"
                                >
                                    Marcar como pagado
                                </button>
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
        </div>
    );
}