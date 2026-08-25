'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { resetFinances } from '@/lib/actions/settings';
import { ConfirmModal } from '@/components/shared/ConfirmModal';

export function DangerZoneSection() {
    const router = useRouter();
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleReset() {
        const res = await resetFinances();
        setConfirmOpen(false);
        if (res.error) setError(res.error);
        else router.refresh();
    }

    return (
        <div className="rounded bg-surface border border-negative/30 p-5 shadow">
            <h3 className="mb-3 font-display text-base font-semibold text-negative">Empezar de cero</h3>
            <p className="mb-3 text-sm text-text-soft">
                Borra cuentas, transacciones, presupuestos, apartados, deudas, préstamos, pagos recurrentes individuales y
                fuentes de ingreso — todo tu historial financiero. No toca el vínculo con tu pareja ni las Metas compartidas.
                Esta acción no se puede deshacer.
            </p>
            <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="rounded-sm border border-negative bg-surface px-4 py-2.5 text-sm font-semibold text-negative"
            >
                Resetear mis finanzas
            </button>
            {error && <p className="mt-2 text-sm text-negative">{error}</p>}
            {confirmOpen && (
                <ConfirmModal
                    message="¿Borrar todos tus datos financieros? Cuentas, transacciones, presupuestos, apartados, deudas, préstamos, pagos recurrentes y fuentes de ingreso desaparecen para siempre. No se puede deshacer."
                    confirmLabel="Sí, borrar todo"
                    onConfirm={handleReset}
                    onCancel={() => setConfirmOpen(false)}
                />
            )}
        </div>
    );
}
