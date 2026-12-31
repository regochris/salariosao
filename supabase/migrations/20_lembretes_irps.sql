-- Lembretes dos prazos do IRPS (página /irps/preciso-declarar).
-- Qualquer visitante pode inscrever-se; só administradores lêem, alteram ou apagam.
create table if not exists public.lembretes (
  id bigint generated always as identity primary key,
  contacto text not null check (char_length(contacto) between 5 and 120),
  canal text not null check (canal in ('email', 'whatsapp')),
  perfis text[] not null default '{}' check (cardinality(perfis) <= 10),
  origem text check (char_length(origem) <= 60),
  consentimento boolean not null check (consentimento),
  cancelado boolean not null default false,
  criado_em timestamptz not null default now()
);

create unique index if not exists lembretes_contacto_unico on public.lembretes (lower(contacto));

alter table public.lembretes enable row level security;

create policy "inscrever lembrete" on public.lembretes
  for insert to anon, authenticated
  with check (consentimento and not cancelado);

create policy "admin le lembretes" on public.lembretes
  for select to authenticated using ((select privado.is_admin()));

create policy "admin altera lembretes" on public.lembretes
  for update to authenticated using ((select privado.is_admin())) with check ((select privado.is_admin()));

create policy "admin apaga lembretes" on public.lembretes
  for delete to authenticated using ((select privado.is_admin()));

grant insert on public.lembretes to anon, authenticated;
grant select, update, delete on public.lembretes to authenticated;
