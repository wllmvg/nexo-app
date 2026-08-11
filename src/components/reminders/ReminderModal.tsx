'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { createReminder, updateReminder, type ActionState } from '@/lib/actions/reminders';
import { EXPENSE_CATEGORIES } from '@/lib/categories';
import type { Account, ReminderFrequency } from '@/lib/database.types';
import type { ReminderWithScope } from '@/lib/data/reminders';

function SubmitButton({ label }: { label: string }) {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            className="rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-surface disabled:opacity-60"
        >
            {pending ? 'Guardando…' : label}
        </button>
    );
}

const EXPENSE_CATEGORY_KEYS = Object.keys(EXPENSE_CATEGORIES);

export function ReminderModal({
    reminder,
    accounts,
    onClose,
}: {
    reminder: ReminderWithScope | null;
    accounts: Account[];
    onClose: () => void;
}) {
    const isEdit = !!reminder;
    const [state, formAction] = useFormState<ActionState, FormData>(isEdit ? updateReminder : createReminder, null);
    const justSubmitted = useRef(false);
    const [frequency, setFrequency] = useState<ReminderFrequency>(reminder?.frequency ?? 'mensual');
    const [scope, setScope] = useState<'individual' | 'pareja'>(reminder?.scope ?? 'individual');

    useEffect(() => {
        if (justSubmitted.current && state === null) onClose();
        justSubmitted.current = false;
    }, [state, onClose]);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4 animate-fade-in">
            <div className="my-8 w-full max-w-sm rounded bg-surface border border-border p-6 animate-scale-in">
                <h2 className="mb-4 font-display text-lg font-semibold">
                    {isEdit ? 'Editar pago recurrente' : 'Nuevo pago recurrente'}
                </h2>

                <form action={formAction} onSubmit={() => { justSubmitted.current = true; }} className="space-y-4">
                    {reminder && <input type="hidden" name="id" value={reminder.id} />}
                    <input type="hidden" name="frequency" value={frequency} />
                    <input type="hidden" name="scope" value={scope} />

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Nombre</label>
                        <input
                            name="name"
                            type="text"
                            required
                            defaultValue={reminder?.name}
                            placeholder="Ej: Netflix, Recibo de luz..."
                            className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-text-soft">Monto</label>
                            <input
                                name="amount"
                                type="number"
                                step="0.01"
                                min="0.01"
                                required
                                defaultValue={reminder?.amount}
                                placeholder="0"
                                className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-text-soft">Categoría</label>
                            <select
                                name="category"
                                required
                                defaultValue={reminder?.category ?? EXPENSE_CATEGORY_KEYS[0]}
                                className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                            >
                                {EXPENSE_CATEGORY_KEYS.map((c) => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Frecuencia</label>
                        <div className="flex gap-2 rounded-sm bg-surface-alt p-1">
                            <button
                                type="button"
                                onClick={() => setFrequency('mensual')}
                                className={`flex-1 rounded-sm py-2 text-sm font-semibold ${frequency === 'mensual' ? 'bg-primary text-surface' : 'text-text-soft'}`}
                            >
                                Mensual
                            </button>
                            <button
                                type="button"
                                onClick={() => setFrequency('unica')}
                                className={`flex-1 rounded-sm py-2 text-sm font-semibold ${frequency === 'unica' ? 'bg-primary text-surface' : 'text-text-soft'}`}
                            >
                                Pago único
                            </button>
                        </div>
                    </div>

                    {frequency === 'mensual' ? (
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-text-soft">Día de pago (del mes)</label>
                            <input
                                name="dueDay"
                                type="number"
                                min="1"
                                max="31"
                                required
                                defaultValue={reminder?.due_day ?? undefined}
                                placeholder="Ej: 15"
                                className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                            />
                        </div>
                    ) : (
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-text-soft">Fecha de pago</label>
                            <input
                                name="dueDate"
                                type="date"
                                required
                                defaultValue={reminder?.due_date ?? ''}
                                className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                            />
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-text-soft">Avisar con (días)</label>
                            <input
                                name="reminderDaysBefore"
                                type="number"
                                min="0"
                                max="30"
                                defaultValue={reminder?.reminder_days_before ?? 7}
                                className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-text-soft">Alcance</label>
                            <div className="flex gap-2 rounded-sm bg-surface-alt p-1">
                                <button
                                    type="button"
                                    onClick={() => setScope('individual')}
                                    className={`flex-1 rounded-sm py-2 text-[11px] font-semibold ${scope === 'individual' ? 'bg-primary text-surface' : 'text-text-soft'}`}
                                >
                                    Individual
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setScope('pareja')}
                                    className={`flex-1 rounded-sm py-2 text-[11px] font-semibold ${scope === 'pareja' ? 'bg-primary text-surface' : 'text-text-soft'}`}
                                >
                                    Pareja
                                </button>
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Cuenta de pago sugerida</label>
                        <select
                            name="accountId"
                            required
                            defaultValue={reminder?.account_id ?? accounts[0]?.id ?? ''}
                            className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                        >
                            {accounts.length === 0 && <option value="">Agrega una cuenta primero</option>}
                            {accounts.map((a) => (
                                <option key={a.id} value={a.id}>{a.name}</option>
                            ))}
                        </select>
                        <p className="mt-1 text-[11px] text-text-soft">
                            Solo puedes elegir cuentas tuyas — al momento de pagar, quien lo pague elige desde su propia cuenta.
                        </p>
                    </div>

                    {state?.error && <p className="text-sm text-negative">{state.error}</p>}

                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={onClose} className="px-3 py-2.5 text-sm font-semibold text-text-soft">
                            Cancelar
                        </button>
                        <SubmitButton label={isEdit ? 'Guardar cambios' : 'Crear'} />
                    </div>
                </form>
            </div>
        </div>
    );
}