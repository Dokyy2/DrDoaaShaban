-- Security hardening 2026-12-22. Apply AFTER 22_owner_control_room.sql and
-- migrations/20261114120000_permission_enforcement_and_named_profiles.sql.
-- Idempotent. Does not create users, change passwords, or touch patient rows.
begin;

-- 1) No anonymous/PUBLIC execution of any clinic function. Public booking
--    goes through the Edge Function with service_role; staff use authenticated.
do $$
declare r record;
begin
  for r in
    select p.oid::regprocedure as sig
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('public','private')
  loop
    execute format('revoke all on function %s from public, anon', r.sig);
  end loop;
end $$;

-- 2) Pin search_path on every SECURITY DEFINER function (hijack defence).
do $$
declare r record;
begin
  for r in
    select p.oid::regprocedure as sig
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('public','private') and p.prosecdef
  loop
    execute format('alter function %s set search_path = pg_catalog, public, private', r.sig);
  end loop;
end $$;

-- 3) RLS on every public table; no direct anonymous table access.
do $$
declare r record;
begin
  for r in select tablename from pg_tables where schemaname='public'
  loop
    execute format('alter table public.%I enable row level security', r.tablename);
    execute format('revoke all on table public.%I from public, anon', r.tablename);
  end loop;
end $$;

-- 4) Permission matrix is the server-side gate: fail closed for unknown keys.
create or replace function private.require_clinic_permission(p_permission text)
returns void language plpgsql stable security definer
set search_path = pg_catalog, public, private as $$
begin
  if p_permission is null or not (p_permission = any(private.clinic_permission_catalog())) then
    raise exception 'unknown permission key' using errcode='22023';
  end if;
  if not private.has_clinic_permission(p_permission) then
    raise exception 'permission denied: %', p_permission using errcode='42501';
  end if;
end $$;
revoke all on function private.require_clinic_permission(text) from public, anon;
grant execute on function private.require_clinic_permission(text) to authenticated;

notify pgrst, 'reload schema';
commit;
