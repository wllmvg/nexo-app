import { getBudgetsWithSpent } from '@/lib/data/budgets';
import { getVisibleReminders } from '@/lib/data/reminders';
import { getHouseholdLinked } from '@/lib/data/profile';
import { reminderStatus } from '@/lib/reminders-utils';
import { getDebtsWithInstallments } from '@/lib/data/debts';
import { getAccounts } from '@/lib/data/accounts';
import { currentStatement, payDate } from '@/lib/card-installments';
import { parsePrefs } from '@/lib/prefs';
import type { Profile } from '@/lib/database.types';

export type Notification = { id: string; icon: 'alert' | 'warning' | 'bell'; text: string; level: 'alert' | 'warning' };

// Equivalente a generateInsights + generateReminderNotifications del
// prototipo, fusionados en una sola función server-side: presupuestos
// cerca/excedidos del límite, y pagos recurrentes por vencer (usa
// reminderStatus() - el mismo cálculo, ya corregido, que usa la página de
// Pagos recurrentes, así que la campana y la lista SIEMPRE coinciden).
export async function getNotifications(profile: Profile): Promise<Notification[]> {
    const notifications: Notification[] = [];
    const prefs = parsePrefs(profile.prefs);

    const [budgets, linked] = await Promise.all([
        getBudgetsWithSpent(profile.id, prefs.monthStartDay),
        getHouseholdLinked(profile.household_id),
    ]);

    for (const b of prefs.notifyBudgetPct ? budgets : []) {
        const pct = b.limit > 0 ? Math.round((b.spent / b.limit) * 100) : 0;
        if (pct >= 100) {
            notifications.push({
                id: `budget:${b.id}`,
                icon: 'alert',
                text: `Superaste el presupuesto de ${b.category} (${pct}%)`,
                level: 'alert',
            });
        } else if (pct >= prefs.notifyBudgetPct) {
            notifications.push({
                id: `budget:${b.id}`,
                icon: 'warning',
                text: `Vas en ${pct}% del presupuesto de ${b.category}`,
                level: 'warning',
            });
        }
    }

    const reminders = await getVisibleReminders(profile.id, profile.household_id, linked);
    for (const r of prefs.notifyReminders ? reminders : []) {
        const status = reminderStatus(r);
        if (status.paid) continue;
        if (status.daysUntil <= r.reminder_days_before) {
            const when =
                status.daysUntil < 0
                    ? `vencido hace ${Math.abs(status.daysUntil)} día(s)`
                    : status.daysUntil === 0
                        ? 'vence hoy'
                        : `vence en ${status.daysUntil} día(s)`;
            notifications.push({
                id: `reminder:${r.id}:${status.iso}`,
                icon: status.daysUntil < 0 ? 'alert' : 'bell',
                text: `${r.name} ${when}`,
                level: status.daysUntil < 0 ? 'alert' : 'warning',
            });
        }
    }

    if (prefs.notifyInstallments) notifications.push(...(await dueSoon(profile.id)));

    return notifications;
}
// Cuotas de deuda y pagos de tarjeta que vencen en 5 días o menos (o ya vencieron).
async function dueSoon(profileId: string): Promise<Notification[]> {
    const [debts, accounts] = await Promise.all([getDebtsWithInstallments(profileId), getAccounts(profileId)]);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const days = (date: Date) => Math.round((date.getTime() - today.getTime()) / 86400000);
    const item = (id: string, name: string, left: number): Notification => ({
        id,
        icon: left < 0 ? 'alert' : 'bell',
        level: left < 0 ? 'alert' : 'warning',
        text: left < 0 ? `${name} vencido hace ${-left} día(s)` : left === 0 ? `${name} vence hoy` : `${name} vence en ${left} día(s)`,
    });
    const out: Notification[] = [];
    for (const debt of debts) {
        const next = debt.installments.find((i) => !i.paid);
        if (!next) continue;
        const [y, m, d] = next.due_date.split('-').map(Number);
        const left = days(new Date(y!, m! - 1, d!));
        if (left <= 5) out.push(item(`debt:${next.id}`, `Cuota ${next.number} de ${debt.title}`, left));
    }
    for (const a of accounts) {
        if (a.type !== 'credito' || !a.cut_day || !a.pay_day || Number(a.balance) >= 0) continue;
        const left = days(payDate(currentStatement(today, a.cut_day, a.pay_day), a.cut_day, a.pay_day));
        if (left <= 5) out.push(item(`card:${a.id}`, `Pago de ${a.name}`, left));
    }
    return out;
}
