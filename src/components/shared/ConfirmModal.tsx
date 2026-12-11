'use client';

import { useState } from 'react';
import { Modal } from '@/components/shared/Modal';

// Reemplazo de window.confirm() con el diseño del aplicativo — mismo overlay
// y card que el resto de los modales (DebtModal, PayReminderModal, etc).
export function ConfirmModal({
    message,
    confirmLabel = 'Eliminar',
    danger = true,
    onConfirm,
    onCancel,
}: {
    message: string;
    confirmLabel?: string;
    danger?: boolean;
    onConfirm: () => void | Promise<void>;
    onCancel: () => void;
}) {
    const [pending, setPending] = useState(false);

    async function handleConfirm() {
        setPending(true);
        await onConfirm();
        setPending(false);
    }

    return (
        <Modal onClose={onCancel}>
            <p className="mb-5 text-sm text-text">{message}</p>
            <div className="flex justify-end gap-2">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={pending}
                    className="px-3 py-2.5 text-sm font-semibold text-text-soft disabled:opacity-60"
                >
                    Cancelar
                </button>
                <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={pending}
                    className={`rounded-sm px-4 py-2.5 text-sm font-semibold text-surface disabled:opacity-60 ${danger ? 'bg-negative' : 'bg-primary'}`}
                >
                    {pending ? 'Un momento…' : confirmLabel}
                </button>
            </div>
        </Modal>
    );
}
