import { getCurrentUserAndProfile } from '@/lib/data/profile';
import { getAccounts } from '@/lib/data/accounts';
import { AccountsClient } from '@/components/accounts/AccountsClient';

export default async function CuentasPage() {
    const { profile } = await getCurrentUserAndProfile();
    if (!profile) return null;

    const accounts = await getAccounts(profile.id);

    return <AccountsClient accounts={accounts} profile={profile} />;
}