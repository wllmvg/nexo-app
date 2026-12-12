-- Ejecutar una vez en Supabase > SQL Editor. Lo usa Configuración.
alter table profiles add column if not exists prefs jsonb not null default '{}';

-- "Eliminar mi cuenta": solo puede borrar a quien la llama (auth.uid()).
create or replace function delete_my_account()
returns void language plpgsql security definer set search_path = public as $$
declare v_id uuid := auth.uid(); v_hogar uuid;
begin
  if v_id is null then raise exception 'Sin sesión'; end if;
  select household_id into v_hogar from profiles where id = v_id;
  -- Los movimientos primero, para que sus triggers no choquen con el borrado de cuentas.
  delete from transactions where profile_id = v_id;
  delete from auth.users where id = v_id;
  delete from households h where h.id = v_hogar and not exists (select 1 from profiles where household_id = v_hogar);
end $$;
revoke all on function delete_my_account() from public, anon;
grant execute on function delete_my_account() to authenticated;
