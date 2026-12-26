create table if not exists public.rate_hits (
  id bigint generated always as identity primary key,
  bucket text not null,
  created_at timestamptz not null default now()
);

create index if not exists rate_hits_bucket_created_at on public.rate_hits (bucket, created_at);

alter table public.rate_hits enable row level security;

create or replace function public.rate_hit(p_bucket text, p_max integer, p_hours integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  hits integer;
begin
  delete from public.rate_hits where created_at < now() - interval '2 days';
  select count(*) into hits
  from public.rate_hits
  where bucket = p_bucket and created_at > now() - make_interval(hours => p_hours);
  if hits >= p_max then
    return false;
  end if;
  insert into public.rate_hits (bucket) values (p_bucket);
  return true;
end;
$$;

revoke all on function public.rate_hit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_hit(text, integer, integer) to service_role;
