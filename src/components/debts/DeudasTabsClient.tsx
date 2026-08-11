'use client';

import { useState } from 'react';
import { DebtsClient } from './DebtsClient';
import { RemindersClient } from '@/components/reminders/RemindersClient';
import { LoansClient } from '@/components/loans/LoansClient';
import type { Account, Loan, Profile } from '@/lib/database.types';
import type { DebtWithInstallments } from '@/lib/data/debts';
import type { ReminderWithScope } from '@/lib/data/reminders';

// Misma decisión que en el prototipo: "Pagos recurrentes" vive como pestaña
// dentro de esta misma página, no como ítem de menú aparte — el nav ya
// apunta aquí bajo el nombre "Pagos recurrentes" (ver Sidebar.tsx).
export function DeudasTabsClient({
    debts,
    reminders,
    loans,
    accounts,
    profile,
}: {
    debts: DebtWithInstallments[];
    reminders: ReminderWithScope[];
    loans: Loan[];
    accounts: Account[];
    profile: Profile;
}) {
    const [tab, setTab] = useState<'deudas' | 'recordatorios' | 'prestamos'>('recordatorios');

    return (
        <div>
            <div className="mb-5 flex max-w-md gap-2 rounded-sm bg-surface-alt p-1">
                <button
                    onClick={() => setTab('recordatorios')}
                    className={`flex-1 rounded-sm py-2 text-sm font-semibold ${tab === 'recordatorios' ? 'bg-primary text-surface' : 'text-text-soft'}`}
                >
                    Pagos recurrentes
                </button>
                <button
                    onClick={() => setTab('deudas')}
                    className={`flex-1 rounded-sm py-2 text-sm font-semibold ${tab === 'deudas' ? 'bg-primary text-surface' : 'text-text-soft'}`}
                >
                    Deudas
                </button>
                <button
                    onClick={() => setTab('prestamos')}
                    className={`flex-1 rounded-sm py-2 text-sm font-semibold ${tab === 'prestamos' ? 'bg-primary text-surface' : 'text-text-soft'}`}
                >
                    Préstamos
                </button>
            </div>

            {tab === 'deudas' ? (
                <DebtsClient debts={debts} accounts={accounts} profile={profile} />
            ) : tab === 'prestamos' ? (
                <LoansClient loans={loans} accounts={accounts} profile={profile} />
            ) : (
                <RemindersClient reminders={reminders} accounts={accounts} profile={profile} />
            )}
        </div>
    );
}