'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import { joinHousehold, unlinkHousehold, type ActionState } from '@/lib/actions/settings';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { CheckIcon } from '@/components/icons';

function JoinButton() {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            className="rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-surface disabled:opacity-60"
        >
            {pending ? 'Vinculando…' : 'Vincular'}
        </button>
    );
}

// Reemplaza el toggle "vincular/desvincular" del prototipo — acá el vínculo
// es real (una segunda cuenta de verdad se unió con este código), así que
// no hay nada que "activar": solo compartir/ingresar el código, o salir de
// verdad del hogar compartido.
export function LinkSection({
    linked,
    partnerName,
    inviteCode,
}: {
    linked: boolean;
    partnerName: string | null;
    inviteCode: string | null;
}) {
    const router = useRouter();
    const [copied, setCopied] = useState(false);
    const [joinState, joinAction] = useFormState<ActionState, FormData>(joinHousehold, null);
    const justSubmitted = useRef(false);
    const [unlinking, setUnlinking] = useState(false);
    const [unlinkError, setUnlinkError] = useState<string | null>(null);
    const [confirmOpen, setConfirmOpen] = useState(false);

    // linked/partnerName vienen del Server Component — sin refresh no se
    // verían hasta navegar a otra página.
    useEffect(() => {
        if (!justSubmitted.current) return;
        justSubmitted.current = false;
        if (joinState === null) router.refresh();
    }, [joinState, router]);

    async function copy() {
        if (!inviteCode) return;
        await navigator.clipboard.writeText(inviteCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    }

    async function handleUnlink() {
        setUnlinking(true);
        setUnlinkError(null);
        const res = await unlinkHousehold();
        setUnlinking(false);
        setConfirmOpen(false);
        if (res.error) setUnlinkError(res.error);
        else router.refresh();
    }

    return (
        <div className="rounded bg-surface border border-border p-5 shadow">
            <h3 className="mb-3 font-display text-base font-semibold">Vínculo de pareja</h3>
            {linked ? (
                <div>
                    <p className="mb-3 text-sm text-text-soft">
                        Vinculado con <b className="text-text">{partnerName}</b> — comparten Metas, Gastos compartidos, y lo que
                        marques como &quot;en pareja&quot; en Pagos recurrentes.
                    </p>
                    <button
                        type="button"
                        onClick={() => setConfirmOpen(true)}
                        disabled={unlinking}
                        className="rounded-sm border border-border bg-surface-alt px-4 py-2.5 text-sm font-semibold text-negative disabled:opacity-60"
                    >
                        {unlinking ? 'Desvinculando…' : 'Desvincular'}
                    </button>
                    {unlinkError && <p className="mt-2 text-sm text-negative">{unlinkError}</p>}
                </div>
            ) : (
                <div className="flex flex-col gap-5">
                    <div>
                        <p className="mb-3 text-sm text-text-soft">
                            Aún no se ha unido nadie a tu hogar. Comparte este código con tu pareja — lo ingresa al registrarse, en
                            &quot;En pareja&quot;, o acá mismo desde su cuenta.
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

                    <div className="border-t border-border pt-4">
                        <p className="mb-2 text-sm text-text-soft">¿Tu pareja ya tiene cuenta? Ingresa su código para vincularte.</p>
                        <form action={joinAction} onSubmit={() => { justSubmitted.current = true; }} className="flex items-center gap-2">
                            <input
                                name="inviteCode"
                                type="text"
                                required
                                maxLength={6}
                                placeholder="Ej: A3F9K2"
                                className="flex-1 rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm uppercase tracking-widest"
                            />
                            <JoinButton />
                        </form>
                        {joinState?.error && <p className="mt-2 text-sm text-negative">{joinState.error}</p>}
                    </div>
                </div>
            )}
            {confirmOpen && (
                <ConfirmModal
                    message="¿Desvincularte? Dejarás de compartir Metas y Gastos compartidos con tu pareja — cada quien queda en su propio hogar."
                    onConfirm={handleUnlink}
                    onCancel={() => setConfirmOpen(false)}
                />
            )}
        </div>
    );
}
