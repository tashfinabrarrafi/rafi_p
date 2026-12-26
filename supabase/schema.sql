-- Run this SQL once in your Supabase Dashboard -> SQL Editor

create table if not exists public.cms_content (
  id text primary key default 'site',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_auth (
  id text primary key default 'primary',
  username text not null,
  password_hash text not null,
  salt text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.inquiries (
  id text primary key,
  source text not null check (source in ('lets-talk', 'contact')),
  name text not null default '',
  contact text not null,
  subject text not null default '',
  message text not null,
  read boolean not null default false,
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_inquiries_created_at
  on public.inquiries (created_at desc);

-- Lock down direct public/anon PostgREST access; Next.js API routes use SUPABASE_SERVICE_ROLE_KEY.
alter table public.cms_content enable row level security;
alter table public.admin_auth enable row level security;
alter table public.inquiries enable row level security;

-- The Next.js server uses SUPABASE_SERVICE_ROLE_KEY. Grant it table access
-- explicitly so the API routes can read and write these tables.
grant all privileges on table public.cms_content to service_role;
grant all privileges on table public.admin_auth to service_role;
grant all privileges on table public.inquiries to service_role;

-- Storage bucket for uploaded portfolio images, videos, and CV files
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do update set public = true;
