import { parsePrefs } from '@/lib/prefs';
import { getCurrentUserAndProfile } from '@/lib/data/profile';
import { getAccounts } from '@/lib/data/accounts';
import { getSavingsData } from '@/lib/data/savings';
import { getEnvelopes } from '@/lib/data/envelopes';
import { EnvelopesSection } from '@/components/savings/EnvelopesSection';

export default async function AhorroPage() {
    const { profile } = await getCurrentUserAndProfile();
    if (!profile) return null;

    const [data, accounts, envelopes] = await Promise.all([
        getSavingsData(profile.id, parsePrefs(profile.prefs).monthStartDay),
        getAccounts(profile.id),
        getEnvelopes(profile.id),
    ]);

    // Los apartados de tipo "presupuesto" se gestionan desde Presupuestos, no
    // aquí - esta página solo muestra los de ahorro libre.
    const savingsEnvelopes = envelopes.filter((e) => e.kind === 'ahorro');

    return <EnvelopesSection envelopes={savingsEnvelopes} accounts={accounts} profile={profile} data={data} />;
}
