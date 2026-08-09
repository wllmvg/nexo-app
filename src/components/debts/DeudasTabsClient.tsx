'use client';

import { useState } from 'react';
import { DebtsClient } from './DebtsClient';
import { RemindersClient } from '@/components/reminders/RemindersClient';
import type { Account, Profile } from '@/lib/database.types';
import type { DebtWithInstallments } from '@/lib/data/debts';
import type { ReminderWithScope } from '@/lib/data/reminders';

// Misma decisión que en el prototipo: "Pagos recurrentes" vive como pestaña
// dentro de esta misma página, no como ítem de menú aparte — el nav ya
// apunta aquí bajo el nombre "Pagos recurrentes" (ver Sidebar.tsx).
export function DeudasTabsClient({
    debts,
    reminders,
    accounts,
    profile,
}: {
    debts: DebtWithInstallments[];
    reminders: ReminderWithScope[];
    accounts: Account[];
    profile: Profile;
}) {
    const [tab, setTab] = useState<'deudas' | 'recordatorios'>('deudas');

    return (
        <div>
            <div className="mb-5 flex max-w-sm gap-2 rounded-sm bg-surface-alt p-1">
                <button
                    onClick={() => setTab('deudas')}
                    className={`flex-1 rounded-sm py-2 text-sm font-semibold ${tab === 'deudas' ? 'bg-primary text-surface' : 'text-text-soft'}`}
                >
                    Deudas
                </button>
                <button
                    onClick={() => setTab('recordatorios')}
                    className={`flex-1 rounded-sm py-2 text-sm font-semibold ${tab === 'recordatorios' ? 'bg-primary text-surface' : 'text-text-soft'}`}
                >
                    Pagos recurrentes
                </button>
            </div>

            {tab === 'deudas' ? (
                <DebtsClient debts={debts} accounts={accounts} profile={profile} />
            ) : (
                <RemindersClient reminders={reminders} accounts={accounts} profile={profile} />
            )}
        </div>
    );
}