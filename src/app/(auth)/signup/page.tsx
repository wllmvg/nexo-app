'use client';

import { useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import Link from 'next/link';
import { signUp } from '@/lib/actions/auth';
import { NexoMarkIcon, ChevronLeftIcon } from '@/components/icons';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-sm bg-primary py-3 font-semibold text-surface disabled:opacity-60"
    >
      {pending ? 'Creando cuenta…' : 'Crear cuenta'}
    </button>
  );
}

export default function SignupPage() {
  const [mode, setMode] = useState<'crear' | 'unirse'>('crear');
  const [state, formAction] = useFormState(signUp, null);

  return (
    <div data-theme="sylveon" className="force-light animate-fade-in-up relative flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <Link href="/" className="absolute left-4 top-4 flex items-center gap-1 text-sm font-semibold text-text-soft hover:text-text">
        <ChevronLeftIcon className="h-4 w-4" /> Volver
      </Link>
      <Link href="/" className="mb-4">
        <NexoMarkIcon className="h-14 w-14" />
      </Link>
      <div className="w-full max-w-sm rounded bg-surface p-7 shadow border border-border">
        <h1 className="mb-1 text-center font-display text-xl font-semibold">Crea tu cuenta</h1>
        <p className="mb-5 text-center text-sm text-text-soft">
          Empieza tu propio espacio, o únete al de tu pareja con su código.
        </p>

        {/* Elegir modo: crear hogar nuevo vs. unirse con código existente */}
        <div className="mb-5 flex gap-2 rounded-sm bg-surface-alt p-1">
          <button
            type="button"
            onClick={() => setMode('crear')}
            className={`flex-1 rounded-sm py-2 text-sm font-semibold ${mode === 'crear' ? 'bg-primary text-surface' : 'text-text-soft'}`}
          >
            Personal
          </button>
          <button
            type="button"
            onClick={() => setMode('unirse')}
            className={`flex-1 rounded-sm py-2 text-sm font-semibold ${mode === 'unirse' ? 'bg-primary text-surface' : 'text-text-soft'}`}
          >
            En pareja
          </button>
        </div>

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="mode" value={mode} />
          <div>
            <label className="mb-1 block text-xs font-semibold text-text-soft">Nombre para mostrar</label>
            <input name="name" type="text" required maxLength={24}
              className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm" />
          </div>
          {mode === 'unirse' && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-soft">Código de invitación</label>
              <input name="inviteCode" type="text" required maxLength={6} placeholder="Ej: A3F9K2"
                className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm uppercase tracking-widest" />
              <p className="mt-1 text-xs text-text-soft">Se lo pides a tu pareja — lo encuentra en Configuración una vez tenga su cuenta creada.</p>
            </div>
          )}
          <div>
            <label className="mb-1 block text-xs font-semibold text-text-soft">Correo</label>
            <input name="email" type="email" required
              className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-text-soft">Contraseña</label>
            <input name="password" type="password" required minLength={6}
              className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm" />
          </div>
          {state?.error && <p className="text-sm text-negative">{state.error}</p>}
          {state?.message && <p className="text-sm text-positive">{state.message}</p>}
          <SubmitButton />
        </form>

        <p className="mt-5 text-center text-sm text-text-soft">
          ¿Ya tienes cuenta?{' '}
          <Link href="/login" className="font-semibold text-primary-dark">
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
