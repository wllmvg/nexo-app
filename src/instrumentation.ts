// El servidor (Vercel) corre en UTC: sin esto, "hoy" y la hora de los movimientos se adelantan 5 h.
// Misma zona que usan las funciones SQL de supabase/schema.sql.
export function register() {
    if (process.env.NEXT_RUNTIME === 'nodejs') process.env.TZ = 'America/Bogota';
}
