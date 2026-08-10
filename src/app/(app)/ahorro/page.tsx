import { getCurrentUserAndProfile } from '@/lib/data/profile';
import { getAccounts } from '@/lib/data/accounts';
import { getSavingsData } from '@/lib/data/savings';
import { getEnvelopes } from '@/lib/data/envelopes';
import { formatCurrency } from '@/lib/format';
import { SavingsView } from '@/components/savings/SavingsView';
import { EnvelopesSection } from '@/components/savings/EnvelopesSection';

export default async function AhorroPage() {
    const { profile } = await getCurrentUserAndProfile();
    if (!profile) return null;

    const [data, accounts, envelopes] = await Promise.all([
        getSavingsData(profile.id),
        getAccounts(profile.id),
        getEnvelopes(profile.id),
    ]);

    // Los apartados de tipo "presupuesto" se gestionan desde Presupuestos, no
    // aquí — esta página solo muestra los de ahorro libre.
    const savingsEnvelopes = envelopes.filter((e) => e.kind === 'ahorro');
    const totalSaved = savingsEnvelopes.reduce((s, e) => s + Number(e.balance), 0);
    const fmt = (n: number) => formatCurrency(n, profile);

    return (
        <div>
            <SavingsView data={data} profile={profile} totalSavedText={fmt(totalSaved)} />
            <div className="mt-5">
                <EnvelopesSection envelopes={savingsEnvelopes} accounts={accounts} profile={profile} />
            </div>
        </div>
    );
}