create or replace function public.track_link_click(link_slug text, link_referrer text default null)
returns table(destination text, active boolean)
language plpgsql
security definer
set search_path = public
as $$
declare selected_link public.links%rowtype;
begin
  select l.* into selected_link
  from public.links as l
  where l.slug = lower(link_slug) and l.active = true;
  if not found then return; end if;
  update public.links as l
  set clicks = l.clicks + 1, updated_at = now()
  where l.id = selected_link.id;
  insert into public.link_events(link_id, referrer)
  values (selected_link.id, left(link_referrer, 500));
  return query select selected_link.destination, selected_link.active;
end;
$$;
