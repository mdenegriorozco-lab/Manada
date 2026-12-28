-- Qué versión de los términos y la privacidad aceptó cada persona, y cuándo.
-- La ley peruana pide poder probar el consentimiento: nadie lo edita ni lo borra desde la app.
-- Se va con la cuenta.
create table public.legal_acceptances (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  version date not null,
  accepted_at timestamptz not null default now(),
  primary key (user_id, version)
);

alter table public.legal_acceptances enable row level security;
revoke all on public.legal_acceptances from anon, authenticated;
grant all on public.legal_acceptances to service_role;
-- La persona y la hora las pone la base, no quien escribe.
grant select, insert (version) on public.legal_acceptances to authenticated;
create policy legal_acceptances_select on public.legal_acceptances for select to authenticated
  using (user_id = (select auth.uid()));
create policy legal_acceptances_insert on public.legal_acceptances for insert to authenticated
  with check (user_id = (select auth.uid()));
