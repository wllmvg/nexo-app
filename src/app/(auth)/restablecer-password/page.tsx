'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { NexoMarkIcon } from '@/components/icons';

// El link del correo trae el token de recuperación en el fragmento de la URL
// (#access_token=...&type=recovery) — nunca llega al servidor, así que la
// sesión de recuperación solo existe en el cliente. Por eso este formulario
// llama a supabase.auth.updateUser() directo con el cliente de navegador, en
// vez de pasar por un Server Action como el resto del app.
export default function RestablecerPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) return setError('La contraseña debe tener al menos 6 caracteres.');
    if (password !== confirm) return setError('Las contraseñas no coinciden.');

    setPending(true);
    setError(null);
    const supabase = createClient();
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setPending(false);
    if (updateError) return setError(updateError.message);

    router.push('/dashboard');
  }

  return (
    <div data-theme="sylveon" className="force-light animate-fade-in-up flex min-h-screen flex-col items-center justify-center px-4">
      <div className="mb-4">
        <NexoMarkIcon className="h-14 w-14" />
      </div>
      <div className="w-full max-w-sm rounded bg-surface p-7 shadow border border-border">
        <h1 className="mb-1 text-center font-display text-xl font-semibold">Nueva contraseña</h1>
        <p className="mb-6 text-center text-sm text-text-soft">Elige la contraseña con la que vas a entrar de ahora en adelante.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-text-soft">Nueva contraseña</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-text-soft">Confirma la contraseña</label>
            <input
              type="password"
              required
              minLength={6}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
            />
          </div>
          {error && <p className="text-sm text-negative">{error}</p>}
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-sm bg-primary py-3 font-semibold text-surface disabled:opacity-60"
          >
            {pending ? 'Guardando…' : 'Guardar contraseña'}
          </button>
        </form>
      </div>
    </div>
  );
}
