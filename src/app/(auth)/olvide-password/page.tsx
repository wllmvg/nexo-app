'use client';

import { useFormState, useFormStatus } from 'react-dom';
import Link from 'next/link';
import { requestPasswordReset } from '@/lib/actions/auth';
import { NexoMarkIcon, ChevronLeftIcon } from '@/components/icons';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-sm bg-primary py-3 font-semibold text-surface disabled:opacity-60"
    >
      {pending ? 'Enviando…' : 'Enviar link de recuperación'}
    </button>
  );
}

export default function OlvidePasswordPage() {
  const [state, formAction] = useFormState(requestPasswordReset, null);

  return (
    <div data-theme="sylveon" className="force-light animate-fade-in-up relative flex min-h-screen flex-col items-center justify-center px-4">
      <Link href="/login" className="absolute left-4 top-4 flex items-center gap-1 text-sm font-semibold text-text-soft hover:text-text">
        <ChevronLeftIcon className="h-4 w-4" /> Volver
      </Link>
      <Link href="/" className="mb-4">
        <NexoMarkIcon className="h-14 w-14" />
      </Link>
      <div className="w-full max-w-sm rounded bg-surface p-7 shadow border border-border">
        <h1 className="mb-1 text-center font-display text-xl font-semibold">Recuperar contraseña</h1>
        <p className="mb-6 text-center text-sm text-text-soft">Te mandamos un link para elegir una nueva.</p>

        {state?.message ? (
          <p className="text-center text-sm text-positive">{state.message}</p>
        ) : (
          <form action={formAction} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-soft">Correo</label>
              <input
                name="email"
                type="email"
                required
                className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
              />
            </div>
            {state?.error && <p className="text-sm text-negative">{state.error}</p>}
            <SubmitButton />
          </form>
        )}
      </div>
    </div>
  );
}
