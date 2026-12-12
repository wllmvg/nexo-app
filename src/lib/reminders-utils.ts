// Utilidades PURAS sobre pagos recurrentes — separadas de lib/data/reminders.ts
// (server-only) por la misma razón que transactions-utils.ts y debts-utils.ts.
//
import type { PaymentReminder } from '@/lib/database.types';

function daysInMonth(y: number, m: number): number {
    return new Date(y, m + 1, 0).getDate();
}
function isoLocal(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function todayISO(): string {
    return isoLocal(new Date());
}

function reminderCurrentPeriod(r: PaymentReminder): { iso: string; paid: boolean } {
    if (r.frequency === 'unica') return { iso: r.due_date ?? todayISO(), paid: !!r.paid };
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const day = r.due_day ?? 1;
    const iso = isoLocal(new Date(y, m, Math.min(day, daysInMonth(y, m))));
    const monthPrefix = iso.slice(0, 7);
    return { iso, paid: (r.paid_periods ?? []).includes(monthPrefix) };
}

// Un mensual sin pagar se queda en el mes actual (vencido) hasta que se marque.
// Solo salta al siguiente si se creó después de la fecha de este mes.
// shortcut: no arrastra meses anteriores sin pagar; hacerlo si hace falta llevar mora.
function reminderDue(r: PaymentReminder): { iso: string; paid: boolean } {
    const current = reminderCurrentPeriod(r);
    if (r.frequency === 'unica' || current.paid || current.iso >= isoLocal(new Date(r.created_at))) return current;
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const day = Math.min(r.due_day ?? 1, daysInMonth(next.getFullYear(), next.getMonth()));
    const iso = isoLocal(new Date(next.getFullYear(), next.getMonth(), day));
    return { iso, paid: (r.paid_periods ?? []).includes(iso.slice(0, 7)) };
}

export type ReminderStatus = { paid: boolean; iso: string; daysUntil: number };

export function reminderStatus(r: PaymentReminder): ReminderStatus {
    const base = reminderDue(r);
    const [y, m, d] = base.iso.split('-').map(Number);
    const dueDate = new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
    const [ty, tm, td] = todayISO().split('-').map(Number);
    const today = new Date(ty ?? 1970, (tm ?? 1) - 1, td ?? 1);
    const daysUntil = Math.round((dueDate.getTime() - today.getTime()) / 86400000);
    return { paid: base.paid, iso: base.iso, daysUntil };
}