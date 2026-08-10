import { getCurrentUserAndProfile } from '@/lib/data/profile';
import { getAccounts } from '@/lib/data/accounts';
import { getTransactions } from '@/lib/data/transactions';
import { getEnvelopes } from '@/lib/data/envelopes';
import { TransactionsClient } from '@/components/transactions/TransactionsClient';

export default async function TransaccionesPage() {
    const { profile } = await getCurrentUserAndProfile();
    if (!profile) return null;

    const [accounts, transactions, envelopes] = await Promise.all([
        getAccounts(profile.id),
        getTransactions(profile.id),
        getEnvelopes(profile.id),
    ]);

    return <TransactionsClient transactions={transactions} accounts={accounts} envelopes={envelopes} profile={profile} />;
}