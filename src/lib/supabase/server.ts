import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { Database } from '@/lib/database.types';
import { demoClient, isDemo } from '@/lib/demo/server';

// Usar en Server Components, Server Actions y Route Handlers. Lee/escribe la
// sesión desde las cookies de la petición - así RLS en Supabase sabe quién
// es auth.uid() sin que el cliente tenga que mandar el token a mano.
export function createClient(): ReturnType<typeof realClient> {
  if (isDemo()) return demoClient() as unknown as ReturnType<typeof realClient>;
  return realClient();
}

function realClient() {
  const cookieStore = cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value, ...options });
          } catch {
            // Se puede ignorar si se llama desde un Server Component (no puede
            // escribir cookies); el middleware se encarga de refrescar la sesión.
          }
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value: '', ...options });
          } catch {
            // ídem
          }
        },
      },
    }
  );
}
