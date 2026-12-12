alter table public.transformations
  add column if not exists gender text not null default 'muski'
    check (gender in ('muski', 'zenski')),
  add column if not exists featured boolean not null default false,
  add column if not exists images text[] not null default '{}';

update public.transformations
set featured = true
where image like '/images/transformacije/%';
