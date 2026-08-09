# Nuestras Finanzas — migración a React + Supabase + Vercel

Este es el arranque de la migración del prototipo (un solo HTML) a una app
real: Next.js 14 (App Router) + TypeScript + Tailwind, Supabase como base de
datos/auth, desplegado en Vercel.

## Qué incluye esta fase (Fase 1: base + Dashboard)

- Esquema completo de Supabase (`supabase/schema.sql`) — **todas** las tablas
  de **todos** los módulos del prototipo, con RLS. Aunque solo migramos el
  Dashboard todavía, el esquema ya está listo para el resto.
- Autenticación real (registro/login) con Supabase Auth, reemplazando el
  switcher de demo Ella/Tú/Nosotros.
- Modelo de "hogar" con código de invitación: quien crea la cuenta primero
  genera un hogar y un código; la pareja se une con ese código al registrarse.
- Layout autenticado: Sidebar (desktop) + navegación inferior (móvil) +
  Topbar con el perfil activo, con los mismos 5 grupos de navegación del
  prototipo.
- Dashboard: cuentas, tienes/debes/neto, este mes vs. mes pasado,
  presupuestos, últimos movimientos — todo con datos reales de Supabase.

## Lo que falta (próximas fases — dime cuál seguimos)

Transacciones (crear/editar/eliminar), Cuentas, Tarjetas, Presupuestos,
Deudas + Pagos recurrentes, Metas, Gastos compartidos (con el slider de
ajuste manual), Reportes, Tendencias, Configuración (temas, moneda, datos de
perfil), la campana de notificaciones, y exportación `.ics`.

---

## 1. Crear el proyecto de Supabase (lo tienes que hacer tú)

1. Ve a [supabase.com/dashboard](https://supabase.com/dashboard) → **New project**.
2. Cuando esté listo, ve a **SQL Editor** → **New query**, pega el contenido
   completo de `supabase/schema.sql` → **Run**.
3. Ve a **Project Settings → API** y copia:
   - `Project URL`
   - `anon public` key
4. (Opcional pero recomendado para probar rápido) En **Authentication →
   Providers → Email**, desactiva "Confirm email" mientras desarrollas, así
   no tienes que revisar el correo cada vez que pruebas un registro.

## 2. Correr localmente

```bash
npm install
cp .env.local.example .env.local
# pega tu Project URL y anon key en .env.local
npm run dev
```

Abre http://localhost:3000 — te debería mandar a `/login`.

## 3. (Opcional) Regenerar los tipos de TypeScript desde el esquema real

`src/lib/database.types.ts` está escrito a mano por ahora. Una vez tengas el
proyecto creado, puedes generar el archivo real (más preciso, se actualiza
solo si cambias el esquema):

```bash
npx supabase login
npx supabase gen types typescript --project-id TU_PROJECT_ID > src/lib/database.types.ts
```

## 4. Desplegar en Vercel

1. Sube este proyecto a un repo de GitHub.
2. En [vercel.com/new](https://vercel.com/new), importa el repo.
3. En **Environment Variables**, agrega las mismas dos variables de
   `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
4. Deploy. Vercel detecta Next.js automáticamente, no hace falta configurar nada más.

---

## Decisiones de arquitectura (y por qué)

- **Next.js App Router en vez de Vite SPA**: Vercel es de los mismos
  creadores de Next.js (cero configuración de build/deploy), y los Server
  Components nos dejan pedirle datos a Supabase directamente en el servidor
  sin exponer lógica de negocio ni hacer round-trips extra desde el cliente.
- **Server Actions en vez de una API REST aparte**: para mutaciones (crear
  cuenta, pagar cuota, etc.) evitan tener que mantener endpoints `/api/*`
  duplicando validación — el formulario llama la función del servidor
  directo.
- **RLS de Postgres en vez de filtrar en el cliente**: la seguridad vive en
  la base de datos, no en el código de la app — aunque alguien manipule el
  cliente, Supabase no le va a devolver datos de otra persona.
- **Un `profile_id` por persona, cuentas/transacciones SIEMPRE privadas**:
  igual que en el prototipo, cada quien tiene sus propias cuentas; lo único
  que se comparte por diseño es `goals` y lo que se marque explícitamente
  como `household_id` en pagos recurrentes.
