'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TransactionModal } from '@/components/transactions/TransactionModal';
import type { Account, Envelope } from '@/lib/database.types';

// Vive en el layout autenticado (no en la página de Transacciones), así que
// aparece en cualquier pantalla de la app — Dashboard, Cuentas, Deudas, etc.
export function GlobalAddButton({ accounts, envelopes }: { accounts: Account[]; envelopes: Envelope[] }) {
    const [open, setOpen] = useState(false);
    const router = useRouter();

    // router.refresh() vuelve a pedir los datos del servidor para la página
    // actual — sin esto, si creas un movimiento desde, por ejemplo, Deudas, el
    // Dashboard no se enteraría del cambio hasta que navegaras a otro lado y
    // volvieras.
    function handleClose() {
        setOpen(false);
        router.refresh();
    }

    return (
        <>
            <button
                onClick={() => setOpen(true)}
                disabled={accounts.length === 0}
                title={accounts.length === 0 ? 'Agrega una cuenta primero' : 'Nuevo movimiento'}
                className="fixed bottom-20 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-3xl font-bold leading-none text-surface shadow-lg transition-transform hover:scale-105 disabled:opacity-50 md:bottom-8 md:right-8"
            >
                +
            </button>
            {open && (
                <TransactionModal transaction={null} accounts={accounts} envelopes={envelopes} onClose={handleClose} />
            )}
        </>
    );
}