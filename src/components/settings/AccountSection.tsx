'use client';

import { useEffect, useRef } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { changePassword, logOut, type AuthFormState } from '@/lib/actions/auth';

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <button type="submit" disabled={pending} className="btn-primary px-4 py-2.5 text-sm">
            {pending ? 'Guardando…' : 'Cambiar contraseña'}
        </button>
    );
}

export function AccountSection({ email }: { email: string }) {
    const [state, formAction] = useFormState<AuthFormState, FormData>(changePassword, null);
    const form = useRef<HTMLFormElement>(null);
    useEffect(() => {
        if (state?.message) form.current?.reset();
    }, [state]);

    return (
        <>
            <div className="rounded bg-surface border border-border p-5 shadow">
                <h3 className="mb-1 font-display text-base font-semibold">Acceso</h3>
                <p className="mb-4 break-all text-sm text-text-soft">Entras con {email}</p>
                <form ref={form} action={formAction} className="max-w-sm space-y-3">
                    <label className="block text-xs font-semibold text-text-soft">
                        Contraseña actual
                        <input name="current" type="password" required autoComplete="current-password" className="input mt-1" />
                    </label>
                    <label className="block text-xs font-semibold text-text-soft">
                        Contraseña nueva (mínimo 8 caracteres)
                        <input name="next" type="password" required minLength={8} autoComplete="new-password" className="input mt-1" />
                    </label>
                    {state?.error && <p role="alert" className="text-sm text-negative">{state.error}</p>}
                    {state?.message && <p role="status" className="text-sm text-positive">{state.message}</p>}
                    <SubmitButton />
                </form>
            </div>
            <div className="rounded bg-surface border border-border p-5 shadow">
                <h3 className="mb-1 font-display text-base font-semibold">Cerrar sesión</h3>
                <p className="mb-3 text-sm text-text-soft">Cierra tu sesión en este y en todos tus dispositivos.</p>
                <form action={logOut}>
                    <button type="submit" className="rounded-sm border border-border bg-surface-alt px-4 py-2.5 text-sm font-semibold text-negative">
                        Cerrar sesión
                    </button>
                </form>
            </div>
        </>
    );
}
