'use server';

import { redirect } from 'next/navigation';
import { cookies, headers } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { isDemo } from '@/lib/demo/server';

export type AuthFormState = { error?: string; message?: string } | null;

export async function logIn(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = String(formData.get('email') ?? '');
  const password = String(formData.get('password') ?? '');
  if (!email || !password) return { error: 'Completa correo y contraseña.' };

  cookies().delete('demo'); // entrar de verdad sale de la demo
  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };

  const chosen = cookies().get('startPage')?.value;
  redirect(chosen === '/transacciones' || chosen === '/presupuestos' ? chosen : '/dashboard');
}

export async function changePassword(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const current = String(formData.get('current') ?? '');
  const next = String(formData.get('next') ?? '');
  if (next.length < 8) return { error: 'La contraseña nueva necesita al menos 8 caracteres.' };

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

  // Se pide la actual para que no baste con un celular desbloqueado.
  const { error: wrong } = await supabase.auth.signInWithPassword({ email: user.email, password: current });
  if (wrong) return { error: 'La contraseña actual no es correcta.' };

  const { error } = await supabase.auth.updateUser({ password: next });
  if (error) return { error: error.message };
  return { message: 'Contraseña cambiada.' };
}

export async function logOut() {
  if (isDemo()) redirect('/demo/salir');
  const supabase = createClient();
  await supabase.auth.signOut({ scope: 'local' });
  redirect('/login');
}

export async function logOutEverywhere() {
  if (isDemo()) redirect('/demo/salir');
  const supabase = createClient();
  await supabase.auth.signOut({ scope: 'global' });
  redirect('/login');
}

// No confirma si el correo existe o no (mismo mensaje siempre) - evitar que
// alguien use este formulario para averiguar qué correos están registrados.
export async function requestPasswordReset(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = String(formData.get('email') ?? '').trim();
  if (!email) return { error: 'Ingresa tu correo.' };

  const supabase = createClient();
  const origin = headers().get('origin');
  await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/restablecer-password` });

  return { message: 'Si ese correo tiene una cuenta, te llegó un link para restablecer tu contraseña.' };
}
