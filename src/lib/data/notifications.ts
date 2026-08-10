import { getBudgetsWithSpent } from '@/lib/data/budgets';
import { getVisibleReminders } from '@/lib/data/reminders';
import { getHouseholdLinked } from '@/lib/data/profile';
import { reminderStatus } from '@/lib/reminders-utils';
import type { Profile } from '@/lib/database.types';

export type Notification = { id: string; icon: 'alert' | 'warning' | 'bell'; text: string; level: 'alert' | 'warning' };

// Equivalente a generateInsights + generateReminderNotifications del
// prototipo, fusionados en una sola función server-side: presupuestos
// cerca/excedidos del límite, y pagos recurrentes por vencer (usa
// reminderStatus() — el mismo cálculo, ya corregido, que usa la página de
// Pagos recurrentes, así que la campana y la lista SIEMPRE coinciden).
export async function getNotifications(profile: Profile): Promise<Notification[]> {
    const notifications: Notification[] = [];

    const [budgets, linked] = await Promise.all([
        getBudgetsWithSpent(profile.id),
        getHouseholdLinked(profile.household_id),
    ]);

    for (const b of budgets) {
        const pct = b.limit > 0 ? Math.round((b.spent / b.limit) * 100) : 0;
        if (pct >= 100) {
            notifications.push({
                id: `budget:${b.id}`,
                icon: 'alert',
                text: `Superaste el presupuesto de ${b.category} (${pct}%)`,
                level: 'alert',
            });
        } else if (pct >= 80) {
            notifications.push({
                id: `budget:${b.id}`,
                icon: 'warning',
                text: `Vas en ${pct}% del presupuesto de ${b.category}`,
                level: 'warning',
            });
        }
    }

    const reminders = await getVisibleReminders(profile.id, profile.household_id, linked);
    for (const r of reminders) {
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

    return notifications;
}