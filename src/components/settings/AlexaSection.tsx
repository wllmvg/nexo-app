'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { generateAlexaToken, revokeAlexaToken } from '@/lib/actions/alexa';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { MicIcon } from '@/components/icons';

export function AlexaSection({ connected }: { connected: boolean }) {
    const router = useRouter();
    const [token, setToken] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [confirm, setConfirm] = useState<'generar' | 'quitar' | null>(null);

    async function handleGenerate() {
        setConfirm(null);
        const res = await generateAlexaToken();
        if (res.error) setError(res.error);
        else setToken(res.token ?? null);
        router.refresh();
    }

    async function handleRevoke() {
        setConfirm(null);
        setToken(null);
        const res = await revokeAlexaToken();
        if (res.error) setError(res.error);
        router.refresh();
    }

    return (
        <div className="rounded bg-surface border border-border p-5 shadow">
            <h3 className="mb-3 flex items-center gap-2 font-display text-base font-semibold"><MicIcon /> Alexa</h3>
            <p className="mb-3 text-sm text-text-soft">
                Registra gastos, préstamos y pagos mensuales, pregunta tus saldos y borra movimientos hablándole a tu Alexa.
                La skill necesita una clave personal: quien la tenga puede hacer todo eso a tu nombre, así que no la compartas.
            </p>
            {token && (
                <div className="mb-3 rounded-sm border border-border bg-surface-alt p-3">
                    <p className="mb-2 text-sm font-semibold">Cópiala ahora en la skill: no se vuelve a mostrar.</p>
                    <code className="block select-all break-all text-sm">{token}</code>
                </div>
            )}
            {error && <p className="mb-3 text-sm text-negative">{error}</p>}
            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => (connected ? setConfirm('generar') : handleGenerate())}
                    className="btn-primary px-4 py-2.5 text-sm"
                >
                    {connected ? 'Generar clave nueva' : 'Generar clave'}
                </button>
                {connected && (
                    <button
                        type="button"
                        onClick={() => setConfirm('quitar')}
                        className="rounded-sm border border-border bg-surface-alt px-4 py-2.5 text-sm font-semibold text-negative"
                    >
                        Desconectar Alexa
                    </button>
                )}
            </div>
            {confirm && (
                <ConfirmModal
                    message={
                        confirm === 'generar'
                            ? '¿Generar una clave nueva? La actual deja de funcionar y tendrás que ponerla en la skill.'
                            : '¿Desconectar Alexa? La skill dejará de poder registrar movimientos.'
                    }
                    onConfirm={confirm === 'generar' ? handleGenerate : handleRevoke}
                    onCancel={() => setConfirm(null)}
                />
            )}
        </div>
    );
}
