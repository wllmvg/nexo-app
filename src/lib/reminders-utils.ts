// Utilidades PURAS sobre pagos recurrentes — separadas de lib/data/reminders.ts
// (server-only) por la misma razón que transactions-utils.ts y debts-utils.ts.
//
// reminderStatus() es el mismo arreglo que hicimos en el prototipo: separa
// "cuál es el período de ESTE mes y si está pagado" (reminderCurrentPeriod)
// de "cuál es el próximo vencimiento SIN pagar" (reminderNextDue) — mezclar
// ambas cosas fue justo el bug que hacía que algo pagado nunca apareciera
// como pagado (porque la función siempre saltaba al mes siguiente).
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

function reminderNextDue(r: PaymentReminder): { iso: string; paid: boolean } {
    if (r.frequency === 'unica') return { iso: r.due_date ?? todayISO(), paid: !!r.paid };
    const now = new Date();
    let y = now.getFullYear();
    let m = now.getMonth();
    const day = r.due_day ?? 1;
    let iso = isoLocal(new Date(y, m, Math.min(day, daysInMonth(y, m))));
    let monthPrefix = iso.slice(0, 7);
    const paidThisPeriod = (r.paid_periods ?? []).includes(monthPrefix);
    if (paidThisPeriod || todayISO() > iso) {
        m += 1;
        if (m > 11) { m = 0; y += 1; }
        iso = isoLocal(new Date(y, m, Math.min(day, daysInMonth(y, m))));
        monthPrefix = iso.slice(0, 7);
    }
    return { iso, paid: (r.paid_periods ?? []).includes(monthPrefix) };
}

export type ReminderStatus = { paid: boolean; iso: string; daysUntil: number };

export function reminderStatus(r: PaymentReminder): ReminderStatus {
    const current = reminderCurrentPeriod(r);
    const base = current.paid ? current : reminderNextDue(r);
    const [y, m, d] = base.iso.split('-').map(Number);
    const dueDate = new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
    const [ty, tm, td] = todayISO().split('-').map(Number);
    const today = new Date(ty ?? 1970, (tm ?? 1) - 1, td ?? 1);
    const daysUntil = Math.round((dueDate.getTime() - today.getTime()) / 86400000);
    return { paid: base.paid, iso: base.iso, daysUntil };
}