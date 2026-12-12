import { getCurrentUserAndProfile, getHouseholdLinked } from '@/lib/data/profile';
import { getAccounts } from '@/lib/data/accounts';
import { getDebtsWithInstallments } from '@/lib/data/debts';
import { getVisibleReminders } from '@/lib/data/reminders';
import { DeudasTabsClient } from '@/components/debts/DeudasTabsClient';

export default async function DeudasPage() {
    const { profile } = await getCurrentUserAndProfile();
    if (!profile) return null;

    const linked = await getHouseholdLinked(profile.household_id);

    const [accounts, debts, reminders] = await Promise.all([
        getAccounts(profile.id),
        getDebtsWithInstallments(profile.id),
        getVisibleReminders(profile.id, profile.household_id, linked),
    ]);

    return <DeudasTabsClient debts={debts} reminders={reminders} accounts={accounts} profile={profile} />;
}