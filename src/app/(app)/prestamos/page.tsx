import { getCurrentUserAndProfile } from '@/lib/data/profile';
import { getAccounts } from '@/lib/data/accounts';
import { getLoans } from '@/lib/data/loans';
import { LoansClient } from '@/components/loans/LoansClient';

// La misma vista que la pestaña "Préstamos" de /deudas, con entrada propia en el menú.
export default async function PrestamosPage() {
    const { profile } = await getCurrentUserAndProfile();
    if (!profile) return null;

    const [accounts, loans] = await Promise.all([getAccounts(profile.id), getLoans(profile.id)]);
    return <LoansClient loans={loans} accounts={accounts} profile={profile} />;
}
