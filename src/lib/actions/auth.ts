'use server';

import { redirect } from 'next/navigation';
import { cookies, headers } from 'next/headers';
import { createClient } from '@/lib/supabase/server';

export type AuthFormState = { error?: string; message?: string } | null;

export async function logIn(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = String(formData.get('email') ?? '');
  const password = String(formData.get('password') ?? '');
  if (!email || !password) return { error: 'Completa correo y contraseña.' };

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
  const supabase = createClient();
  await supabase.auth.signOut({ scope: 'local' });
  redirect('/login');
}

export async function logOutEverywhere() {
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

type SignUpMode = 'crear' | 'unirse';

export async function signUp(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = String(formData.get('email') ?? '');
  const password = String(formData.get('password') ?? '');
  const name = String(formData.get('name') ?? '').trim();
  const mode = String(formData.get('mode') ?? 'crear') as SignUpMode;
  const inviteCode = String(formData.get('inviteCode') ?? '').trim().toUpperCase();

  if (!email || !password || !name) return { error: 'Completa todos los campos.' };
  if (mode === 'unirse' && !inviteCode) return { error: 'Ingresa el código de invitación de tu pareja.' };

  const supabase = createClient();

  // 1. Resolver el household_id ANTES de crear la cuenta - si es "unirse",
  // validamos el código con una función RPC (security definer) en vez de
  // una consulta normal, porque en este punto el usuario TODAVÍA no está
  // autenticado y una select directa chocaría con RLS.
  let householdId: string;
  if (mode === 'unirse') {
    const { data: foundId, error: findError } = await supabase.rpc('find_household_by_invite_code', {
      code: inviteCode,
    });
    if (findError || !foundId) {
      return { error: 'Ese código de invitación no existe. Revísalo con tu pareja.' };
    }
    householdId = foundId;
  } else {
    const { data: created, error: createError } = await supabase.rpc('create_household_with_invite');
    if (createError || !created || created.length === 0) {
      return { error: 'No se pudo crear el hogar. Intenta de nuevo.' };
    }
    householdId = created[0].id;
  }

  // 2. Crear la cuenta de autenticación. El nombre y el household_id van en
  // los metadatos del usuario - el trigger handle_new_user() en Postgres
  // los lee de ahí para crear el perfil automáticamente (ver schema.sql).
  // Esto evita depender de una sesión activa justo después de signUp(),
  // que no existe si tu proyecto tiene "Confirm email" activado.
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name, household_id: householdId } },
  });
  if (authError) {
    return { error: authError.message };
  }

  // 3. Si no hay sesión todavía, es porque falta confirmar el correo - no
  // podemos redirigir al dashboard (las rutas protegidas exigen sesión).
  if (!authData.session) {
    return { message: 'Cuenta creada - revisa tu correo para confirmar antes de entrar.' };
  }

  redirect('/dashboard');
}
