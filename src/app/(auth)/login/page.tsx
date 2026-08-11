'use client';

import { useFormState, useFormStatus } from 'react-dom';
import Link from 'next/link';
import { logIn } from '@/lib/actions/auth';
import { NexoMarkIcon, ChevronLeftIcon } from '@/components/icons';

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
    <div data-theme="sylveon" className="force-light animate-fade-in-up relative flex min-h-screen flex-col items-center justify-center px-4">
      <Link href="/" className="absolute left-4 top-4 flex items-center gap-1 text-sm font-semibold text-text-soft hover:text-text">
        <ChevronLeftIcon className="h-4 w-4" /> Volver
      </Link>
      <Link href="/" className="mb-4">
        <NexoMarkIcon className="h-14 w-14" />
      </Link>
      <div className="w-full max-w-sm rounded bg-surface p-7 shadow border border-border">
        <h1 className="mb-1 text-center font-display text-xl font-semibold">Bienvenido de nuevo</h1>
        <p className="mb-6 text-center text-sm text-text-soft">Entra a tu espacio personal</p>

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
            <div className="mb-1 flex items-center justify-between">
              <label className="block text-xs font-semibold text-text-soft">Contraseña</label>
              <Link href="/olvide-password" className="text-xs font-semibold text-primary-dark">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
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
