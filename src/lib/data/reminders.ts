import { createClient } from '@/lib/supabase/server';
import type { PaymentReminder } from '@/lib/database.types';

export type ReminderWithScope = PaymentReminder & { scope: 'individual' | 'pareja' };

// Combina los recordatorios individuales del perfil con los compartidos del
// hogar (solo si `linked` - igual criterio que Metas y Gastos compartidos
// en el prototipo: si se "desvincula" el hogar, lo compartido deja de verse).
export async function getVisibleReminders(
    profileId: string,
    householdId: string,
    linked: boolean
): Promise<ReminderWithScope[]> {
    const supabase = createClient();

    const individualPromise = supabase
        .from('payment_reminders')
        .select('*')
        .eq('profile_id', profileId)
        .then((r) => r.data ?? []);

    const sharedPromise = linked
        ? supabase
            .from('payment_reminders')
            .select('*')
            .eq('household_id', householdId)
            .then((r) => r.data ?? [])
        : Promise.resolve<PaymentReminder[]>([]);

    const [individual, shared] = await Promise.all([individualPromise, sharedPromise]);

    return [
        ...individual.map((r) => ({ ...r, scope: 'individual' as const })),
        ...shared.map((r) => ({ ...r, scope: 'pareja' as const })),
    ];
}