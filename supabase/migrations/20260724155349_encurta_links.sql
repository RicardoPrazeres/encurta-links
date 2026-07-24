create table public.links (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9_-]{2,80}$'),
  title text not null check (char_length(title) between 1 and 120),
  destination text not null check (destination ~ '^https?://'),
  active boolean not null default true,
  clicks bigint not null default 0,
  owner_id uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.link_events (
  id bigint generated always as identity primary key,
  link_id uuid not null references public.links(id) on delete cascade,
  created_at timestamptz not null default now(),
  referrer text
);

alter table public.links enable row level security;
alter table public.link_events enable row level security;

create policy "Public can read active links" on public.links
  for select using (active = true or owner_id = auth.uid());

create policy "Owner can create links" on public.links
  for insert to authenticated with check (owner_id = auth.uid());

create policy "Owner can edit links" on public.links
  for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "Owner can delete links" on public.links
  for delete to authenticated using (owner_id = auth.uid());

create or replace function public.track_link_click(link_slug text, link_referrer text default null)
returns table(destination text, active boolean)
language plpgsql
security definer
set search_path = public
as $$
declare selected_link public.links%rowtype;
begin
  select * into selected_link from public.links where slug = lower(link_slug) and active = true;
  if not found then return; end if;
  update public.links set clicks = clicks + 1, updated_at = now() where id = selected_link.id;
  insert into public.link_events(link_id, referrer) values (selected_link.id, left(link_referrer, 500));
  return query select selected_link.destination, selected_link.active;
end;
$$;

grant execute on function public.track_link_click(text, text) to anon, authenticated;
