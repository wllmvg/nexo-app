'use client';

import { useState } from 'react';
import { CheckIcon } from '@/components/icons';

// Reemplaza el toggle "vincular/desvincular" del prototipo — acá el vínculo
// es real (una segunda cuenta de verdad se unió con este código), así que
// no hay nada que "activar": solo compartir el código o ver que ya se usó.
export function LinkSection({
    linked,
    partnerName,
    inviteCode,
}: {
    linked: boolean;
    partnerName: string | null;
    inviteCode: string | null;
}) {
    const [copied, setCopied] = useState(false);

    async function copy() {
        if (!inviteCode) return;
        await navigator.clipboard.writeText(inviteCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    }

    return (
        <div className="rounded bg-surface border border-border p-5 shadow">
            <h3 className="mb-3 font-display text-base font-semibold">Vínculo de pareja</h3>
            {linked ? (
                <p className="text-sm text-text-soft">
                    Vinculado con <b className="text-text">{partnerName}</b> — comparten Metas, Gastos compartidos, y lo que
                    marques como &quot;en pareja&quot; en Pagos recurrentes.
                </p>
            ) : (
                <div>
                    <p className="mb-3 text-sm text-text-soft">
                        Aún no se ha unido nadie a tu hogar. Comparte este código con tu pareja — lo ingresa al registrarse, en
                        &quot;Unirme con código&quot;.
                    </p>
                    <div className="flex items-center gap-2">
                        <code className="flex-1 rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-center text-lg font-bold tracking-widest">
                            {inviteCode ?? '—'}
                        </code>
                        <button
                            type="button"
                            onClick={copy}
                            disabled={!inviteCode}
                            className="flex items-center gap-1.5 rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-surface disabled:opacity-60"
                        >
                            {copied ? <><CheckIcon className="h-4 w-4" /> Copiado</> : 'Copiar'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}