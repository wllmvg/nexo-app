import { getCurrentUserAndProfile } from '@/lib/data/profile';
import { getAccounts } from '@/lib/data/accounts';
import { getEnvelopes } from '@/lib/data/envelopes';
import { AccountsClient } from '@/components/accounts/AccountsClient';

export default async function CuentasPage() {
    const { profile } = await getCurrentUserAndProfile();
    if (!profile) return null;

    const [accounts, envelopes] = await Promise.all([
        getAccounts(profile.id),
        getEnvelopes(profile.id),
    ]);

    return <AccountsClient accounts={accounts} envelopes={envelopes} profile={profile} />;
}