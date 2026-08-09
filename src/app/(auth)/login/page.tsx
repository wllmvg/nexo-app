'use client';

import { useFormState, useFormStatus } from 'react-dom';
import Link from 'next/link';
import { logIn } from '@/lib/actions/auth';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-sm bg-primary py-3 font-semibold text-surface disabled:opacity-60"
    >
      {pending ? 'Entrando…' : 'Entrar'}
    </button>
  );
}

export default function LoginPage() {
  const [state, formAction] = useFormState(logIn, null);

  return (
    <div data-theme="sylveon" className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded bg-surface p-7 shadow border border-border">
        <h1 className="mb-1 font-display text-xl font-semibold">Nuestras Finanzas</h1>
        <p className="mb-6 text-sm text-text-soft">Entra a tu espacio personal</p>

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
          <div>
            <label className="mb-1 block text-xs font-semibold text-text-soft">Contraseña</label>
            <input
              name="password"
              type="password"
              required
              className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
            />
          </div>
          {state?.error && <p className="text-sm text-negative">{state.error}</p>}
          <SubmitButton />
        </form>

        <p className="mt-5 text-center text-sm text-text-soft">
          ¿No tienes cuenta?{' '}
          <Link href="/signup" className="font-semibold text-primary-dark">
            Regístrate
          </Link>
        </p>
      </div>
    </div>
  );
}
