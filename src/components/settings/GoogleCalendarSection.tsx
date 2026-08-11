'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { disconnectGoogleCalendar } from '@/lib/actions/google';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { CalendarIcon } from '@/components/icons';
import { NEXO_CALENDAR_NAME } from '@/lib/google-calendar';

export function GoogleCalendarSection({ connected }: { connected: boolean }) {
    const router = useRouter();
    const [confirmOpen, setConfirmOpen] = useState(false);

    async function handleDisconnect() {
        await disconnectGoogleCalendar();
        setConfirmOpen(false);
        router.refresh();
    }

    return (
        <div className="rounded bg-surface border border-border p-5 shadow">
            <h3 className="mb-3 flex items-center gap-1.5 font-display text-base font-semibold">
                <CalendarIcon className="h-4 w-4" /> Google Calendar
            </h3>
            {connected ? (
                <div>
                    <p className="mb-3 text-sm text-text-soft">
                        Conectado — lo que agregues desde Pagos recurrentes o Deudas cae en tu calendario &quot;{NEXO_CALENDAR_NAME}&quot;.
                    </p>
                    <button
                        type="button"
                        onClick={() => setConfirmOpen(true)}
                        className="rounded-sm border border-border bg-surface-alt px-4 py-2.5 text-sm font-semibold text-negative"
                    >
                        Desconectar
                    </button>
                </div>
            ) : (
                <div>
                    <p className="mb-3 text-sm text-text-soft">
                        Conecta tu cuenta para poder agregar, de forma voluntaria, tus pagos recurrentes y deudas a un calendario
                        propio &quot;{NEXO_CALENDAR_NAME}&quot; — no descarga ningún archivo, se crea el evento directo en tu cuenta de Google.
                    </p>
                    <a href="/api/google/connect" className="inline-block rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-surface">
                        Conectar Google Calendar
                    </a>
                </div>
            )}
            {confirmOpen && (
                <ConfirmModal
                    message="¿Desconectar Google Calendar?"
                    onConfirm={handleDisconnect}
                    onCancel={() => setConfirmOpen(false)}
                />
            )}
        </div>
    );
}
