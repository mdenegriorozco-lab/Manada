begin;
-- Aceptar los términos: cada quien lo suyo, sin poder cambiarlo después.
create schema t;
grant usage on schema t to authenticated, anon;
create function t.igual(what text, got anyelement, want anyelement) returns void language plpgsql as $$
begin
  if got is distinct from want then raise exception 'FALLA %: esperaba %, obtuvo %', what, want, got; end if;
end $$;
create function t.sin_permiso(what text, orden text) returns void language plpgsql as $$
begin
  begin execute orden;
  exception when insufficient_privilege then return;
  end;
  raise exception 'FALLA %: no dio error', what;
end $$;
create function t.soy(who int) returns void language sql as $$
  select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000' || who, true) $$;

insert into auth.users (id) select ('00000000-0000-0000-0000-00000000000' || n)::uuid from generate_series(1, 2) n;

select t.soy(1);
set local role authenticated;
insert into public.legal_acceptances (version) values ('2026-12-28') on conflict do nothing;
insert into public.legal_acceptances (version) values ('2026-12-28') on conflict do nothing;
select t.igual('una por versión', (select count(*)::int from public.legal_acceptances), 1);
select t.igual('con la hora de la base', (select accepted_at from public.legal_acceptances), now());

select t.sin_permiso('elegir la hora',
  $$insert into public.legal_acceptances (version, accepted_at) values ('2027-01-01', '2020-01-01')$$);
select t.sin_permiso('aceptar por otra persona',
  $$insert into public.legal_acceptances (user_id, version) values ('00000000-0000-0000-0000-000000000002', '2027-01-01')$$);
select t.sin_permiso('cambiar', $$update public.legal_acceptances set version = '2027-01-01'$$);
select t.sin_permiso('borrar', $$delete from public.legal_acceptances$$);

select t.soy(2);
select t.igual('nadie ve lo ajeno', (select count(*)::int from public.legal_acceptances), 0);

select t.soy(1);
select public.delete_my_account();
reset role;
select t.igual('se va con la cuenta', (select count(*)::int from public.legal_acceptances), 0);

set local role anon;
select t.sin_permiso('sin sesión', $$select 1 from public.legal_acceptances$$);
rollback;
