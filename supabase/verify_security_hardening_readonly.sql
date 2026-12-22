-- Read-only verification after 23_security_hardening.sql. Expect 0 rows each.
select 'anon_execute' as check_name, p.oid::regprocedure::text as object
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname in ('public','private')
  and (has_function_privilege('anon', p.oid, 'execute')
       or has_function_privilege('public', p.oid, 'execute'));
select 'rls_disabled' as check_name, tablename as object
from pg_tables where schemaname='public' and not rowsecurity;
select 'anon_table_grant' as check_name, table_name as object
from information_schema.role_table_grants
where table_schema='public' and grantee in ('anon','PUBLIC');
select 'definer_no_search_path' as check_name, p.oid::regprocedure::text as object
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname in ('public','private') and p.prosecdef
  and not exists (select 1 from unnest(coalesce(p.proconfig,'{}')) c where c like 'search_path=%');
