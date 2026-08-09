import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/lib/database.types';

// Usar en Client Components ('use client'). Cada llamada crea un cliente
// liviano; @supabase/ssr maneja la sesión vía cookies automáticamente.
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
