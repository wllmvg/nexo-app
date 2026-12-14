-- ============================================================================
-- NUESTRAS FINANZAS - esquema completo de Supabase (Postgres + RLS)
-- Consolidado a partir de schema.sql + las migraciones 002 a 006 - este
-- archivo por sí solo deja la base de datos en el estado actual completo,
-- sin tener que correr las migraciones una por una.
-- ============================================================================
-- Cómo aplicar esto:
--   1. Crea un proyecto en https://supabase.com/dashboard
--   2. Ve a SQL Editor → New query, pega este archivo completo → Run
--   (o con la CLI: `supabase db push` apuntando a este archivo como migración)
-- ============================================================================

-- ---------- extensiones ----------
create extension if not exists "uuid-ossp";

-- ============================================================================
-- HOUSEHOLDS (hogares) - reemplaza el switcher de demo Ella/Tú/Nosotros.
-- Un household nace con 1 persona (invite_code generado) y pasa a estar
-- "vinculado" en cuanto una segunda persona se une con ese código.
-- ============================================================================
create table households (
  id uuid primary key default uuid_generate_v4(),
  invite_code text unique not null,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- PROFILES - un registro por usuario de Supabase Auth (auth.users).
-- Reemplaza los objetos hardcodeados state.profiles.sylveon/minimal.
-- ============================================================================
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  household_id uuid not null references households(id) on delete cascade,
  name text not null default 'Nueva persona',
  mark text not null default '👤',              -- ícono/avatar (emoji)
  app_name text not null default 'Finanzas',     -- nombre de la app en su sidebar
  theme text not null default 'sylveon',         -- sylveon | minimal | together | spider | kitty | lavanda | bloom | aurora | nocturno | carbono | oceano
  custom_primary text,                            -- color hex si theme='minimal' personalizado
  currency_symbol text not null default '$',
  -- Colombia usa pesos sin decimales en el uso diario ($10.000, no
  -- $10.000,00) - por eso el default es 0, no 2.
  currency_decimals int not null default 0 check (currency_decimals in (0,2)),
  -- Integración opcional con Google Calendar (ver lib/google-calendar.ts) -
  -- null = no conectado. El refresh token vive en texto plano, protegido
  -- solo por la misma RLS que el resto del perfil (nadie más puede leer tu
  -- fila) - mismo nivel de protección que cualquier otro dato acá, no hay
  -- una bóveda de secretos aparte todavía.
  google_refresh_token text,
  google_calendar_id text,
  created_at timestamptz not null default now()
);

-- Vista de conveniencia: ¿cuántas personas hay en cada hogar? (linked = true si hay 2+)
create view household_status as
  select household_id, count(*) as member_count, count(*) >= 2 as linked
  from profiles
  group by household_id;

-- ============================================================================
-- ACCOUNTS - cuentas y tarjetas de cada persona
-- ============================================================================
create table accounts (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid not null references profiles(id) on delete cascade,
  name text not null,
  icon text not null default '🏦',
  type text not null check (type in ('debito','credito')),
  initial_balance numeric(14,2) not null default 0,
  balance numeric(14,2) not null default 0,
  color text not null default '#8b9ef0',
  credit_limit numeric(14,2),
  created_at timestamptz not null default now()
);

-- ============================================================================
-- TRANSACTIONS
-- ============================================================================
create table transactions (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid not null references profiles(id) on delete cascade,
  account_id uuid not null references accounts(id) on delete cascade,
  type text not null check (type in ('gasto','ingreso')),
  category text not null,
  subcategory text not null default '',
  amount numeric(14,2) not null,          -- negativo=gasto, positivo=ingreso (igual que en el prototipo)
  date date not null,
  time time not null default '00:00',
  description text not null default '',
  tags text[] not null default '{}',
  attachments jsonb not null default '[]',
  created_at timestamptz not null default now()
);
create index transactions_profile_date_idx on transactions(profile_id, date desc);
create index transactions_account_idx on transactions(account_id);

-- ============================================================================
-- BUDGETS (presupuestos) - mensual o semanal, por categoría y opcionalmente
-- acotado a una subcategoría específica, con nombre propio (ej. "Transporte
-- U" solo para bus, sin mezclarse con un taxi ocasional que comparte
-- categoría "Transporte" pero no subcategoría).
-- ============================================================================
create table budgets (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid not null references profiles(id) on delete cascade,
  name text not null,               -- título propio del presupuesto, ej. "Transporte U"
  category text not null,
  subcategory text,                 -- si es null, aplica a TODA la categoría; si no, solo a esa subcategoría exacta
  "limit" numeric(14,2) not null,
  period text not null default 'mensual' check (period in ('mensual','semanal')),
  created_at timestamptz not null default now()
  -- Sin unique(profile_id, category): a propósito, para permitir varios
  -- presupuestos bajo la misma categoría con distinta subcategoría.
);

-- ============================================================================
-- DEBTS + DEBT_INSTALLMENTS
-- ============================================================================
create table debts (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  description text not null default '',
  creditor text not null default '',
  total_amount numeric(14,2) not null,
  created_date date not null default current_date,
  due_date date,                          -- opcional (puede quedar sin fecha límite)
  account_id uuid references accounts(id) on delete set null,
  status text not null default 'pendiente' check (status in ('pendiente','pagando','pagada')),
  created_at timestamptz not null default now()
);

create table debt_installments (
  id uuid primary key default uuid_generate_v4(),
  debt_id uuid not null references debts(id) on delete cascade,
  number int not null,
  due_date date not null,
  amount numeric(14,2) not null,          -- cada cuota guarda SU propio monto (no uno uniforme)
  paid boolean not null default false,
  paid_date date,
  unique(debt_id, number)
);
create index debt_installments_debt_idx on debt_installments(debt_id);

-- ============================================================================
-- LOANS ("Me deben") - inverso de debts: dinero que EL USUARIO prestó a
-- alguien más. Un solo pago total, no cuotas (a diferencia de debts) - al
-- marcarlo pagado se registra un INGRESO en la cuenta que la persona elija
-- en ese momento (ver actions/loans.ts payLoan), no en una cuenta fija.
-- ============================================================================
create table loans (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid not null references profiles(id) on delete cascade,
  borrower text not null,
  description text not null default '',
  amount numeric(14,2) not null,
  date_lent date not null default current_date,
  due_date date,
  status text not null default 'pendiente' check (status in ('pendiente','pagado')),
  paid_date date,
  created_at timestamptz not null default now()
);
create index loans_profile_idx on loans(profile_id);

-- ============================================================================
-- PAYMENT_REMINDERS (pagos recurrentes: suscripciones, recibos...)
-- Puede pertenecer a UNA persona (profile_id) o ser compartido (household_id)
-- - exactamente uno de los dos debe estar presente, nunca ambos ni ninguno.
-- ============================================================================
create table payment_reminders (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid references profiles(id) on delete cascade,
  household_id uuid references households(id) on delete cascade,
  name text not null,
  amount numeric(14,2) not null,
  category text not null,
  frequency text not null check (frequency in ('mensual','unica')),
  due_day int check (due_day between 1 and 31),   -- solo si frequency='mensual'
  due_date date,                                    -- solo si frequency='unica'
  reminder_days_before int not null default 7,
  account_id uuid not null references accounts(id) on delete cascade,
  paid_periods text[] not null default '{}',        -- meses "YYYY-MM" ya pagados (mensual)
  paid boolean not null default false,               -- pagado definitivo (unica)
  paid_date date,
  created_at timestamptz not null default now(),
  constraint reminder_scope_check check (
    (profile_id is not null and household_id is null) or
    (profile_id is null and household_id is not null)
  )
);

-- ============================================================================
-- GOALS (metas de pareja) + GOAL_CONTRIBUTIONS (historial de aportes/retiros)
-- Siempre pertenecen al household, no a una persona.
-- ============================================================================
create table goals (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  name text not null,
  target numeric(14,2) not null,
  target_date text,                       -- texto libre, ej. "Dic 2026" o null = sin fecha límite
  created_at timestamptz not null default now()
);

create table goal_contributions (
  id uuid primary key default uuid_generate_v4(),
  goal_id uuid not null references goals(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  type text not null check (type in ('aporte','retiro')),
  amount numeric(14,2) not null,
  date date not null default current_date,
  created_at timestamptz not null default now()
);
create index goal_contributions_goal_idx on goal_contributions(goal_id);

-- Vista de conveniencia: saldo aportado por cada persona a cada meta
create view goal_balances as
  select
    goal_id,
    profile_id,
    coalesce(sum(case when type='aporte' then amount else -amount end), 0) as balance
  from goal_contributions
  group by goal_id, profile_id;

-- ============================================================================
-- INCOME_SOURCES - solo para la calculadora de "Gastos compartidos"
-- ============================================================================
create table income_sources (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid not null references profiles(id) on delete cascade,
  name text not null,
  amount numeric(14,2) not null,
  frequency text not null check (frequency in ('mensual','quincenal','semanal')),
  created_at timestamptz not null default now()
);

-- ============================================================================
-- ENVELOPES (apartados, "cajitas" al estilo Nu) - dinero que separas de
-- "Tienes" para un propósito: ahorro libre, o un presupuesto específico. El
-- dinero sigue físicamente en tu cuenta real (no se mueve a ningún lado) -
-- lo único que cambia es que deja de contarse como disponible en "Tienes".
--
-- Cómo funciona la contabilidad:
--   - "Apartar" dinero (fondear): SOLO sube envelopes.balance, NO toca
--     accounts.balance ni crea una transacción - no gastaste nada, solo
--     etiquetaste esa plata como "ya tiene destino".
--   - Un gasto que sale de un apartado (transactions.envelope_id set): SÍ es
--     una transacción real, así que accounts.balance baja como siempre, Y
--     ADEMÁS envelopes.balance baja lo mismo - el efecto neto sobre "Tienes"
--     (accounts.balance sumado menos envelopes.balance sumado) es CERO,
--     porque ya se había descontado de "Tienes" al apartarlo.
-- ============================================================================
create table envelopes (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid not null references profiles(id) on delete cascade,
  account_id uuid not null references accounts(id) on delete cascade,
  name text not null,
  kind text not null check (kind in ('ahorro','presupuesto')),
  budget_id uuid references budgets(id) on delete cascade,
  balance numeric(14,2) not null default 0,
  created_at timestamptz not null default now(),
  constraint envelope_budget_check check (
    (kind = 'presupuesto' and budget_id is not null) or
    (kind = 'ahorro' and budget_id is null)
  )
);
create index envelopes_profile_idx on envelopes(profile_id);
create index envelopes_account_idx on envelopes(account_id);

alter table transactions add column if not exists envelope_id uuid references envelopes(id) on delete set null;

-- ============================================================================
-- ROW LEVEL SECURITY
-- Regla general: una persona puede ver/editar SUS propios datos, y puede VER
-- (no necesariamente editar) los datos de su pareja cuando el dato es
-- compartido por diseño (goals, payment_reminders con household_id, y el
-- perfil de la otra persona para mostrar nombre/avatar/cuentas en selects).
-- ============================================================================
alter table households enable row level security;
alter table profiles enable row level security;
alter table accounts enable row level security;
alter table transactions enable row level security;
alter table budgets enable row level security;
alter table debts enable row level security;
alter table debt_installments enable row level security;
alter table loans enable row level security;
alter table payment_reminders enable row level security;
alter table goals enable row level security;
alter table goal_contributions enable row level security;
alter table income_sources enable row level security;
alter table envelopes enable row level security;

-- Helper: household_id de la persona autenticada actual
create or replace function auth_household_id()
returns uuid
language sql stable
security definer
set search_path = public
as $$
  select household_id from profiles where id = auth.uid()
$$;

-- ---------- households ----------
create policy "Ver mi propio hogar"
  on households for select
  using (id = auth_household_id());

-- ---------- profiles ----------
create policy "Ver mi perfil y el de mi pareja"
  on profiles for select
  using (household_id = auth_household_id());
create policy "Editar solo mi propio perfil"
  on profiles for update
  using (id = auth.uid());
create policy "Crear mi propio perfil al registrarme"
  on profiles for insert
  with check (id = auth.uid());

-- ---------- accounts (privadas - nadie más las ve, ni la pareja) ----------
create policy "Ver/editar solo mis propias cuentas"
  on accounts for all
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

-- ---------- transactions (privadas) ----------
create policy "Ver/editar solo mis propias transacciones"
  on transactions for all
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

-- ---------- budgets (privados) ----------
create policy "Ver/editar solo mis propios presupuestos"
  on budgets for all
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

-- ---------- debts (privadas) ----------
create policy "Ver/editar solo mis propias deudas"
  on debts for all
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());
create policy "Ver/editar cuotas de mis propias deudas"
  on debt_installments for all
  using (exists (select 1 from debts d where d.id = debt_id and d.profile_id = auth.uid()))
  with check (exists (select 1 from debts d where d.id = debt_id and d.profile_id = auth.uid()));

create policy "Ver/editar solo mis propios préstamos"
  on loans for all
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

-- ---------- payment_reminders (individual = privado, household = ambos ven) ----------
create policy "Ver mis recordatorios y los compartidos de mi hogar"
  on payment_reminders for select
  using (profile_id = auth.uid() or household_id = auth_household_id());
create policy "Crear recordatorios propios o de mi hogar"
  on payment_reminders for insert
  with check (profile_id = auth.uid() or household_id = auth_household_id());
create policy "Editar mis recordatorios y los compartidos de mi hogar"
  on payment_reminders for update
  using (profile_id = auth.uid() or household_id = auth_household_id());
create policy "Eliminar mis recordatorios y los compartidos de mi hogar"
  on payment_reminders for delete
  using (profile_id = auth.uid() or household_id = auth_household_id());

-- ---------- goals + goal_contributions (siempre compartidas en el hogar) ----------
create policy "Ver/editar metas de mi hogar"
  on goals for all
  using (household_id = auth_household_id())
  with check (household_id = auth_household_id());
create policy "Ver aportes de metas de mi hogar"
  on goal_contributions for select
  using (exists (select 1 from goals g where g.id = goal_id and g.household_id = auth_household_id()));
create policy "Crear aportes en metas de mi hogar"
  on goal_contributions for insert
  with check (
    profile_id = auth.uid()
    and exists (select 1 from goals g where g.id = goal_id and g.household_id = auth_household_id())
  );

-- ---------- income_sources (visibles para ambos, por la calculadora; editables solo por su dueño) ----------
create policy "Ver fuentes de ingreso de mi hogar"
  on income_sources for select
  using (
    profile_id = auth.uid()
    or profile_id in (select id from profiles where household_id = auth_household_id())
  );
create policy "Editar solo mis propias fuentes de ingreso"
  on income_sources for insert with check (profile_id = auth.uid());
create policy "Actualizar solo mis propias fuentes de ingreso"
  on income_sources for update using (profile_id = auth.uid());
create policy "Eliminar solo mis propias fuentes de ingreso"
  on income_sources for delete using (profile_id = auth.uid());

-- ---------- envelopes (privados - nadie más los ve, ni la pareja) ----------
create policy "Ver/editar solo mis propios apartados"
  on envelopes for all
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

-- ============================================================================
-- FUNCIÓN: crear hogar nuevo con código de invitación (usuario nuevo o al desvincularse)
-- ============================================================================
-- Antes usaba md5(random())::text, que solo da caracteres hexadecimales
-- (0-9a-f) - 16^6 ≈ 16.7 millones de combinaciones. Con un SaaS público,
-- eso es adivinable por fuerza bruta contra el RPC (sin límite de intentos
-- acá). Este alfabeto de 31 caracteres (sin 0/O/1/I/L, para que nadie
-- confunda el código al escribirlo a mano) da 31^6 ≈ 887 millones - mismo
-- largo de código, ~53x más difícil de adivinar.
create or replace function generate_invite_code()
returns text
language plpgsql
as $$
declare
  chars text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  code text := '';
begin
  for i in 1..6 loop
    code := code || substring(chars from (floor(random() * length(chars)) + 1)::int for 1);
  end loop;
  return code;
end;
$$;

create or replace function create_household_with_invite()
returns table(id uuid, invite_code text)
language plpgsql
security definer
set search_path = public
as $$
declare
  new_code text;
  new_id uuid;
begin
  loop
    new_code := generate_invite_code();
    exit when not exists (select 1 from households h where h.invite_code = new_code);
  end loop;
  insert into households (invite_code) values (new_code) returning households.id into new_id;
  return query select new_id, new_code;
end;
$$;

-- ============================================================================
-- FUNCIÓN: validar un código de invitación (para vincularse desde Configuración)
-- Se necesita porque en ese momento el usuario TODAVÍA no está autenticado
-- (estamos validando el código ANTES de crear su cuenta), así que una
-- consulta normal a `households` chocaría con RLS. security definer la
-- deja pasar sin abrir la tabla completa a cualquiera.
-- ============================================================================
create or replace function find_household_by_invite_code(code text)
returns uuid
language sql
security definer
set search_path = public
as $$
  select id from households where invite_code = upper(code);
$$;

-- ============================================================================
-- TRIGGER: crear el perfil automáticamente al crear el usuario de auth.
-- No hay registro en la app: los usuarios se crean en Supabase → Authentication → Users.
-- ============================================================================
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_hogar uuid := (new.raw_user_meta_data->>'household_id')::uuid;
begin
  -- Los usuarios se crean desde Supabase, sin metadata: cada uno arranca con su propio hogar.
  if v_hogar is null then
    select id into v_hogar from create_household_with_invite();
  end if;
  insert into public.profiles (id, household_id, name, mark)
  values (
    new.id,
    v_hogar,
    coalesce(new.raw_user_meta_data->>'name', 'Nueva persona'),
    coalesce(left(new.raw_user_meta_data->>'name', 2), '👤')
  );
  return new;
end;
$$;

-- Sin sesión nadie crea hogares ni prueba códigos de invitación.
revoke execute on function create_household_with_invite(), find_household_by_invite_code(text) from public, anon;
grant execute on function create_household_with_invite(), find_household_by_invite_code(text) to authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ============================================================================
-- TRIGGER: mantiene accounts.balance sincronizado automáticamente con
-- transactions - así ningún código de la app (ni uno que se nos olvide
-- escribir bien en el futuro) puede dejar el saldo descuadrado. Reemplaza
-- tener que hacer "balance = balance + monto" a mano en cada Server Action.
-- ============================================================================
create or replace function apply_transaction_balance()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if TG_OP = 'INSERT' then
    update accounts set balance = balance + NEW.amount where id = NEW.account_id;
  elsif TG_OP = 'UPDATE' then
    -- revierte el efecto del monto/cuenta anterior, aplica el nuevo - funciona
    -- aunque se haya cambiado de cuenta o solo el monto.
    update accounts set balance = balance - OLD.amount where id = OLD.account_id;
    update accounts set balance = balance + NEW.amount where id = NEW.account_id;
  elsif TG_OP = 'DELETE' then
    update accounts set balance = balance - OLD.amount where id = OLD.account_id;
  end if;
  return null;
end;
$$;

drop trigger if exists transactions_balance_trigger on transactions;
create trigger transactions_balance_trigger
  after insert or update or delete on transactions
  for each row execute function apply_transaction_balance();

-- ============================================================================
-- TRIGGER: cuando un gasto queda ligado a un apartado (envelope_id), también
-- descuenta de ahí - además de la cuenta real, que ya se descuenta con el
-- trigger de arriba (apply_transaction_balance).
-- ============================================================================
create or replace function apply_envelope_balance()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if TG_OP = 'INSERT' then
    if NEW.envelope_id is not null then
      update envelopes set balance = balance + NEW.amount where id = NEW.envelope_id;
    end if;
  elsif TG_OP = 'UPDATE' then
    if OLD.envelope_id is not null then
      update envelopes set balance = balance - OLD.amount where id = OLD.envelope_id;
    end if;
    if NEW.envelope_id is not null then
      update envelopes set balance = balance + NEW.amount where id = NEW.envelope_id;
    end if;
  elsif TG_OP = 'DELETE' then
    if OLD.envelope_id is not null then
      update envelopes set balance = balance - OLD.amount where id = OLD.envelope_id;
    end if;
  end if;
  return null;
end;
$$;

drop trigger if exists transactions_envelope_balance_trigger on transactions;
create trigger transactions_envelope_balance_trigger
  after insert or update or delete on transactions
  for each row execute function apply_envelope_balance();
-- ============================================================================
-- ALEXA - registrar gastos, préstamos ("me deben") y pagos mensuales por voz,
-- consultar saldos / ahorro / lo que falta por pagar, y borrar movimientos.
-- La skill de Alexa llama estas funciones por la API de Supabase con la anon
-- key + una clave personal que se genera en Configuración → Alexa. En la base
-- solo vive el SHA-256 de esa clave; sin ella las funciones no hacen nada.
-- Bloque idempotente: si tu base ya existe, pega SOLO desde aquí en el SQL Editor.
-- ============================================================================
alter table profiles add column if not exists alexa_token_hash text unique;

-- Quién es el dueño de la clave; lanza error si no existe.
create or replace function alexa_perfil(p_token text)
returns uuid
language plpgsql stable
security definer
set search_path = public, extensions
as $$
declare v_id uuid;
begin
  select id into v_id from profiles
   where alexa_token_hash = encode(digest(coalesce(p_token, ''), 'sha256'), 'hex');
  if v_id is null then raise exception 'token_invalido'; end if;
  return v_id;
end;
$$;

create or replace function alexa_normalizar(t text)
returns text
language sql immutable
as $$ select translate(lower(trim(coalesce(t, ''))), 'áéíóúüñ', 'aeiouun') $$;

-- Cuenta del usuario por nombre hablado ("nequi" → "Nequi 💜"); lanza error si no hay.
create or replace function alexa_cuenta(p_perfil uuid, p_cuenta text)
returns uuid
language plpgsql stable
security definer
set search_path = public
as $$
declare v_id uuid;
begin
  select id into v_id from accounts
   where profile_id = p_perfil
     and alexa_normalizar(p_cuenta) <> ''
     and alexa_normalizar(name) like '%' || alexa_normalizar(p_cuenta) || '%'
   order by (alexa_normalizar(name) = alexa_normalizar(p_cuenta)) desc, created_at
   limit 1;
  if v_id is null then raise exception 'cuenta_no_encontrada'; end if;
  return v_id;
end;
$$;

-- Nombres de las cuentas, para que Alexa pregunte "¿de qué cuenta?".
create or replace function alexa_cuentas(p_token text)
returns jsonb
language sql stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(name order by created_at), '[]'::jsonb)
    from accounts where profile_id = alexa_perfil(p_token)
$$;

-- "Gasté 20 mil en comida de Nequi". Categoría desconocida o vacía → Otro.
create or replace function alexa_gasto(p_token text, p_monto numeric, p_cuenta text, p_categoria text default '', p_descripcion text default '')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_perfil uuid := alexa_perfil(p_token);
  v_cuenta uuid;
  v_ahora timestamp := now() at time zone 'America/Bogota';
  v_cat text;
begin
  if p_monto is null or p_monto <= 0 or p_monto > 1000000000 then raise exception 'monto_invalido'; end if;
  v_cuenta := alexa_cuenta(v_perfil, p_cuenta);
  select c into v_cat from unnest(array['Comida','Transporte','Vivienda','Entretenimiento','Salud','Suscripciones','Compras','Deudas','Otro']) c
   where alexa_normalizar(c) = alexa_normalizar(p_categoria);
  insert into transactions (profile_id, account_id, type, category, subcategory, amount, date, time, description, tags)
  values (v_perfil, v_cuenta, 'gasto', coalesce(v_cat, 'Otro'), case when v_cat is null or v_cat = 'Otro' then 'General' else '' end,
          -round(p_monto, 2), v_ahora::date, v_ahora::time, left(trim(coalesce(p_descripcion, '')), 200), '{alexa}');
  return jsonb_build_object('categoria', coalesce(v_cat, 'Otro'), 'cuenta', (select name from accounts where id = v_cuenta));
end;
$$;

-- "Juan me debe 50 mil".
create or replace function alexa_me_debe(p_token text, p_persona text, p_monto numeric, p_descripcion text default '')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare v_perfil uuid := alexa_perfil(p_token);
begin
  if p_monto is null or p_monto <= 0 or p_monto > 1000000000 then raise exception 'monto_invalido'; end if;
  if trim(coalesce(p_persona, '')) = '' then raise exception 'falta_persona'; end if;
  insert into loans (profile_id, borrower, description, amount, date_lent, status)
  values (v_perfil, left(initcap(trim(p_persona)), 80), left(trim(coalesce(p_descripcion, '')), 200), round(p_monto, 2),
          (now() at time zone 'America/Bogota')::date, 'pendiente');
  return jsonb_build_object('ok', true);
end;
$$;

-- "Tengo que pagar 80 mil todos los 5 de cada mes para el internet, de Bancolombia".
create or replace function alexa_pago_mensual(p_token text, p_nombre text, p_monto numeric, p_dia int, p_cuenta text, p_categoria text default '')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_perfil uuid := alexa_perfil(p_token);
  v_cuenta uuid;
  v_cat text;
begin
  if p_monto is null or p_monto <= 0 or p_monto > 1000000000 then raise exception 'monto_invalido'; end if;
  if p_dia is null or p_dia not between 1 and 31 then raise exception 'dia_invalido'; end if;
  if trim(coalesce(p_nombre, '')) = '' then raise exception 'falta_nombre'; end if;
  v_cuenta := alexa_cuenta(v_perfil, p_cuenta);
  select c into v_cat from unnest(array['Comida','Transporte','Vivienda','Entretenimiento','Salud','Suscripciones','Compras','Deudas','Otro']) c
   where alexa_normalizar(c) = alexa_normalizar(p_categoria);
  insert into payment_reminders (profile_id, name, amount, category, frequency, due_day, account_id)
  values (v_perfil, left(initcap(trim(p_nombre)), 80), round(p_monto, 2), coalesce(v_cat, 'Otro'), 'mensual', p_dia, v_cuenta);
  return jsonb_build_object('cuenta', (select name from accounts where id = v_cuenta));
end;
$$;

-- Las 9 categorías de gasto que entiende alexa_gasto (igual que EXPENSE_CATEGORIES).
create or replace function alexa_categorias(p_token text)
returns jsonb
language sql stable
security definer
set search_path = public
as $$
  select case when alexa_perfil(p_token) is not null then
    '["Comida","Transporte","Vivienda","Entretenimiento","Salud","Suscripciones","Compras","Deudas","Otro"]'::jsonb end
$$;

-- Mismos números que el dashboard: "tienes" = cuentas en positivo menos lo apartado,
-- "debes" = cuentas en negativo, "ahorrado" = apartados de ahorro.
create or replace function alexa_resumen(p_token text)
returns jsonb
language plpgsql stable
security definer
set search_path = public
as $$
declare
  v_perfil uuid := alexa_perfil(p_token);
  v_apartado numeric := coalesce((select sum(balance) from envelopes where profile_id = v_perfil), 0);
begin
  return jsonb_build_object(
    'tienes', greatest(0, coalesce((select sum(balance) from accounts where profile_id = v_perfil and balance > 0), 0) - v_apartado),
    'debes', coalesce((select sum(-balance) from accounts where profile_id = v_perfil and balance < 0), 0),
    'ahorrado', coalesce((select sum(balance) from envelopes where profile_id = v_perfil and kind = 'ahorro'), 0),
    'cuentas', coalesce((select jsonb_agg(jsonb_build_object('nombre', name, 'saldo', balance) order by created_at)
                           from accounts where profile_id = v_perfil), '[]'::jsonb),
    'ahorros', coalesce((select jsonb_agg(jsonb_build_object('nombre', name, 'saldo', balance) order by created_at)
                           from envelopes where profile_id = v_perfil and kind = 'ahorro'), '[]'::jsonb));
end;
$$;

-- "¿Cuánto tengo en Nequi?"
create or replace function alexa_saldo_cuenta(p_token text, p_cuenta text)
returns jsonb
language sql stable
security definer
set search_path = public
as $$
  select jsonb_build_object('cuenta', name, 'saldo', balance)
    from accounts where id = alexa_cuenta(alexa_perfil(p_token), p_cuenta)
$$;

-- "¿Cuánto me falta para pagar la moto?": deudas sin terminar, pagos recurrentes
-- pendientes (este mes si es mensual) y metas del hogar. p_cosa vacío = todo lo pendiente.
create or replace function alexa_falta_pagar(p_token text, p_cosa text default '')
returns jsonb
language plpgsql stable
security definer
set search_path = public
as $$
declare
  v_perfil uuid := alexa_perfil(p_token);
  v_hogar uuid := (select household_id from profiles where id = v_perfil);
  v_mes text := to_char(now() at time zone 'America/Bogota', 'YYYY-MM');
  v_q text := alexa_normalizar(p_cosa);
begin
  return coalesce((select jsonb_agg(x order by x->>'tipo', x->>'nombre') from (
    select jsonb_build_object('tipo', 'deuda', 'nombre', d.title, 'falta',
             greatest(0, d.total_amount - coalesce((select sum(i.amount) from debt_installments i where i.debt_id = d.id and i.paid), 0)),
             'total', d.total_amount, 'fecha_limite', d.due_date) x
      from debts d
     where d.profile_id = v_perfil and d.status <> 'pagada'
       and (v_q = '' or alexa_normalizar(d.title || ' ' || d.creditor || ' ' || d.description) like '%' || v_q || '%')
    union all
    select jsonb_build_object('tipo', 'pago_mensual', 'nombre', r.name, 'falta', r.amount, 'total', r.amount,
             'dia', r.due_day, 'fecha_limite', r.due_date)
      from payment_reminders r
     where (r.profile_id = v_perfil or r.household_id = v_hogar)
       and (case when r.frequency = 'mensual' then not (v_mes = any(r.paid_periods)) else not r.paid end)
       and (v_q = '' or alexa_normalizar(r.name) like '%' || v_q || '%')
    union all
    select jsonb_build_object('tipo', 'meta', 'nombre', g.name, 'falta',
             greatest(0, g.target - coalesce((select sum(case when c.type = 'aporte' then c.amount else -c.amount end)
                                                 from goal_contributions c where c.goal_id = g.id), 0)),
             'total', g.target, 'fecha_limite', g.target_date)
      from goals g
     where g.household_id = v_hogar
       and (v_q = '' or alexa_normalizar(g.name) like '%' || v_q || '%')
  ) t), '[]'::jsonb);
end;
$$;

-- No se borran desde Alexa los movimientos atados a otra cosa (transferencias,
-- devoluciones de préstamos, cuotas de deudas): descuadrarían esas pantallas.
create or replace function alexa_borrable(p_tags text[])
returns boolean
language sql immutable
as $$
  select not exists (select 1 from unnest(p_tags) t
                      where t = 'transferencia' or t like 'loan:%' or t like 'debt-installment:%')
$$;

-- Candidatos para "borra el gasto del almuerzo de hoy" o "borra el último" (p_solo_alexa = solo los que registró Alexa).
create or replace function alexa_buscar_transacciones(p_token text, p_texto text default '', p_fecha date default null,
                                                      p_solo_alexa boolean default false, p_limite int default 5)
returns jsonb
language sql stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'tipo', t.type, 'monto', abs(t.amount), 'descripcion', t.description,
                                               'categoria', t.category, 'cuenta', a.name, 'fecha', t.date, 'hora', to_char(t.time, 'HH24:MI'))
                            order by t.date desc, t.time desc, t.created_at desc), '[]'::jsonb)
    from (select * from transactions t
           where t.profile_id = alexa_perfil(p_token)
             and alexa_borrable(t.tags)
             and (not p_solo_alexa or 'alexa' = any(t.tags))
             and (p_fecha is null or t.date = p_fecha)
             and (alexa_normalizar(p_texto) = ''
                  or alexa_normalizar(t.description || ' ' || t.category || ' ' || t.subcategory) like '%' || alexa_normalizar(p_texto) || '%')
           order by t.date desc, t.time desc, t.created_at desc
           limit least(greatest(coalesce(p_limite, 5), 1), 20)) t
    join accounts a on a.id = t.account_id
$$;

-- Borra por id, después de que Alexa confirme. El saldo de la cuenta se corrige solo (trigger).
create or replace function alexa_borrar_transaccion(p_token text, p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_perfil uuid := alexa_perfil(p_token);
  v_t transactions;
begin
  select * into v_t from transactions where id = p_id and profile_id = v_perfil;
  if v_t.id is null then raise exception 'transaccion_no_encontrada'; end if;
  if not alexa_borrable(v_t.tags) then raise exception 'no_se_puede_borrar'; end if;
  delete from transactions where id = p_id;
  return jsonb_build_object('monto', abs(v_t.amount), 'descripcion', v_t.description);
end;
$$;

-- Abonos parciales a un préstamo ("Juan me pagó 20 de los 50"). Pendiente = amount - paid_amount.
alter table loans add column if not exists paid_amount numeric(14,2) not null default 0;

-- "¿Cuánto me debe Juan?" / candidatos antes de marcar un pago. Solo pendientes.
create or replace function alexa_prestamos(p_token text, p_persona text default '')
returns jsonb
language sql stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'persona', borrower, 'monto', amount, 'pendiente', amount - paid_amount,
                                               'descripcion', description, 'fecha', date_lent) order by date_lent, created_at), '[]'::jsonb)
    from loans
   where profile_id = alexa_perfil(p_token) and status <> 'pagado'
     and (alexa_normalizar(p_persona) = '' or alexa_normalizar(borrower) like '%' || alexa_normalizar(p_persona) || '%')
$$;

-- "Juan ya me pagó" (después de confirmar): registra el ingreso en la cuenta y descuenta lo
-- pendiente. Sin p_monto paga todo. Con p_persona solo sirve si esa persona tiene un único préstamo.
create or replace function alexa_pagar_prestamo(p_token text, p_cuenta text, p_id uuid default null,
                                                p_persona text default '', p_monto numeric default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_perfil uuid := alexa_perfil(p_token);
  v_l loans;
  v_cuenta uuid;
  v_pendiente numeric;
  v_monto numeric;
  v_ahora timestamp := now() at time zone 'America/Bogota';
begin
  if p_id is not null then
    select * into v_l from loans where id = p_id and profile_id = v_perfil and status <> 'pagado';
  elsif alexa_normalizar(p_persona) <> '' then
    if (select count(*) from loans where profile_id = v_perfil and status <> 'pagado'
          and alexa_normalizar(borrower) like '%' || alexa_normalizar(p_persona) || '%') > 1 then
      raise exception 'varios_prestamos';
    end if;
    select * into v_l from loans where profile_id = v_perfil and status <> 'pagado'
       and alexa_normalizar(borrower) like '%' || alexa_normalizar(p_persona) || '%';
  end if;
  if v_l.id is null then raise exception 'prestamo_no_encontrado'; end if;
  v_cuenta := alexa_cuenta(v_perfil, p_cuenta);
  -- Una tarjeta no puede recibir la devolución.
  if (select type from accounts where id = v_cuenta) = 'credito' then raise exception 'cuenta_no_encontrada'; end if;
  v_pendiente := v_l.amount - v_l.paid_amount;
  v_monto := round(coalesce(p_monto, v_pendiente), 2);
  if v_monto <= 0 then raise exception 'monto_invalido'; end if;
  if v_monto > v_pendiente then raise exception 'monto_mayor_al_pendiente'; end if;

  -- Misma marca loan:<id> que payLoan en la app, para que "Deshacer pago" lo encuentre.
  insert into transactions (profile_id, account_id, type, category, subcategory, amount, date, time, description, tags)
  values (v_perfil, v_cuenta, 'ingreso', 'Otro ingreso', 'Otro', v_monto, v_ahora::date, v_ahora::time,
          'Préstamo devuelto - ' || v_l.borrower, array['loan:' || v_l.id]);
  -- Si salió de una cuenta (ver actions/loans.ts), la devolución no cuenta como ingreso.
  update transactions set category = 'Transferencia', subcategory = ''
   where profile_id = v_perfil and tags @> array['loan:' || v_l.id]
     and exists (select 1 from transactions o where o.profile_id = v_perfil and o.tags @> array['loan-out:' || v_l.id]);
  update loans set paid_amount = paid_amount + v_monto,
                   status = case when v_monto = v_pendiente then 'pagado' else status end,
                   paid_date = case when v_monto = v_pendiente then v_ahora::date else paid_date end
   where id = v_l.id;
  return jsonb_build_object('persona', v_l.borrower, 'cuenta', (select name from accounts where id = v_cuenta),
                            'pagado', v_monto, 'pendiente', v_pendiente - v_monto);
end;
$$;

-- "¿Cuánto he gastado este mes / esta semana / hoy?" Mismo criterio que el dashboard:
-- todos los gastos menos las transferencias. Semana desde el lunes, mes desde el día 1.
create or replace function alexa_gastado(p_token text, p_periodo text default 'mes')
returns jsonb
language plpgsql stable
security definer
set search_path = public
as $$
declare
  v_perfil uuid := alexa_perfil(p_token);
  v_hoy date := (now() at time zone 'America/Bogota')::date;
  v_desde date := case p_periodo when 'dia' then v_hoy
                                 when 'semana' then date_trunc('week', v_hoy)::date
                                 when 'mes' then date_trunc('month', v_hoy)::date end;
begin
  if v_desde is null then raise exception 'periodo_invalido'; end if;
  return (select jsonb_build_object('total', coalesce(sum(total), 0), 'desde', v_desde,
                   'por_categoria', coalesce(jsonb_agg(jsonb_build_object('categoria', category, 'total', total) order by total desc), '[]'::jsonb))
            from (select category, sum(-amount) total from transactions
                   where profile_id = v_perfil and type = 'gasto' and category <> 'Transferencia'
                     and date between v_desde and v_hoy
                   group by category) c);
end;
$$;

-- Los ayudantes internos no se pueden llamar desde la API; solo las funciones de Alexa.
revoke execute on function alexa_perfil(text), alexa_cuenta(uuid, text) from public, anon, authenticated;
grant execute on function alexa_cuentas(text), alexa_gasto(text, numeric, text, text, text),
  alexa_me_debe(text, text, numeric, text), alexa_pago_mensual(text, text, numeric, int, text, text),
  alexa_categorias(text), alexa_resumen(text), alexa_saldo_cuenta(text, text), alexa_falta_pagar(text, text),
  alexa_buscar_transacciones(text, text, date, boolean, int), alexa_borrar_transaccion(text, uuid),
  alexa_prestamos(text, text), alexa_pagar_prestamo(text, text, uuid, text, numeric), alexa_gastado(text, text) to anon;

-- Tiempo real: la web se actualiza sola cuando llega algo nuevo (RLS sigue aplicando).
do $$
declare t text;
begin
  foreach t in array array['transactions', 'loans', 'payment_reminders'] loop
    begin
      execute format('alter publication supabase_realtime add table %I', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;

-- Tarjetas de crédito: tasa mensual (%) y días de corte y de pago, para calcular cuotas.
alter table accounts add column if not exists monthly_rate numeric(6,3);
alter table accounts add column if not exists cut_day int check (cut_day between 1 and 31);
alter table accounts add column if not exists pay_day int check (pay_day between 1 and 31);
