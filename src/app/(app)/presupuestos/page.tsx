import { parsePrefs } from '@/lib/prefs';
import { getCurrentUserAndProfile } from '@/lib/data/profile';
import { getBudgetsWithSpent } from '@/lib/data/budgets';
import { getAccounts } from '@/lib/data/accounts';
import { getEnvelopes } from '@/lib/data/envelopes';
import { BudgetsClient } from '@/components/budgets/BudgetsClient';

export default async function PresupuestosPage() {
    const { profile } = await getCurrentUserAndProfile();
    if (!profile) return null;

    const [budgets, accounts, envelopes] = await Promise.all([
        getBudgetsWithSpent(profile.id, parsePrefs(profile.prefs).monthStartDay),
        getAccounts(profile.id),
        getEnvelopes(profile.id),
    ]);

    return <BudgetsClient budgets={budgets} envelopes={envelopes} accounts={accounts} profile={profile} />;
}