import { parsePrefs } from '@/lib/prefs';
import { getCurrentUserAndProfile } from '@/lib/data/profile';
import { getTrendsData } from '@/lib/data/trends';
import { TrendsClient } from '@/components/trends/TrendsClient';

export default async function TendenciasPage() {
    const { profile } = await getCurrentUserAndProfile();
    if (!profile) return null;

    const { months, transactions } = await getTrendsData(profile.id, parsePrefs(profile.prefs).monthStartDay);

    return <TrendsClient months={months} transactions={transactions} profile={profile} />;
}
