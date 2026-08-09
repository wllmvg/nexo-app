import { getCurrentUserAndProfile } from '@/lib/data/profile';
import { getBudgetsWithSpent } from '@/lib/data/budgets';
import { BudgetsClient } from '@/components/budgets/BudgetsClient';

export default async function PresupuestosPage() {
    const { profile } = await getCurrentUserAndProfile();
    if (!profile) return null;

    const budgets = await getBudgetsWithSpent(profile.id);

    return <BudgetsClient budgets={budgets} profile={profile} />;
}