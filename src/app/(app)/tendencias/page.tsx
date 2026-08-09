import { getCurrentUserAndProfile } from '@/lib/data/profile';
import { getTrendsData } from '@/lib/data/trends';
import { TrendsClient } from '@/components/trends/TrendsClient';

export default async function TendenciasPage() {
    const { profile } = await getCurrentUserAndProfile();
    if (!profile) return null;

    const { trends, transactions } = await getTrendsData(profile.id);

    return <TrendsClient trends={trends} transactions={transactions} profile={profile} />;
}