import { getCurrentUserAndProfile, getPartnerProfile } from '@/lib/data/profile';
import { getAccounts } from '@/lib/data/accounts';
import { getIncomeSources } from '@/lib/data/income';
import { SharedExpensesClient } from '@/components/shared-expenses/SharedExpensesClient';

export default async function GastosCompartidosPage() {
    const { profile } = await getCurrentUserAndProfile();
    if (!profile) return null;

    const partner = await getPartnerProfile(profile.household_id, profile.id);

    const [accounts, mySources, partnerSources] = await Promise.all([
        getAccounts(profile.id),
        getIncomeSources(profile.id),
        partner ? getIncomeSources(partner.id) : Promise.resolve([]),
    ]);

    return (
        <SharedExpensesClient
            profile={profile}
            partnerName={partner?.name ?? null}
            mySources={mySources}
            partnerSources={partnerSources}
            accounts={accounts}
        />
    );
}