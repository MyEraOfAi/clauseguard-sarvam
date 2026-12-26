-- ClauseGuard PostgreSQL + Supabase Storage Schema (ap-south-1)
-- Idempotent migration with Row Level Security (RLS) enabled on every table.

create extension if not exists "pgcrypto";

-- 1. profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  preferred_lang text not null default 'en' check (preferred_lang in ('en', 'te')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_upsert_own" on public.profiles;
create policy "profiles_upsert_own" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- 2. audits
create table if not exists public.audits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  location text not null default '',
  mode text not null default 'demo' check (mode in ('demo', 'live')),
  status text not null default 'completed' check (status in ('processing', 'completed', 'failed')),
  risk_score int not null default 0 check (risk_score between 0 and 100),
  risk_level text not null default 'MODERATE',
  gross_area text,
  net_area text,
  hidden_fees_inr numeric not null default 0,
  certificate_hash text,
  summary_en text not null default '',
  summary_te text not null default '',
  is_public boolean not null default false,
  fallback_used boolean not null default false,
  doc_storage_path text,
  audio_storage_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.audits enable row level security;

drop policy if exists "audits_owner_all" on public.audits;
create policy "audits_owner_all" on public.audits
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "audits_public_read" on public.audits;
create policy "audits_public_read" on public.audits
  for select using (is_public = true);

-- 3. audit_claims
create table if not exists public.audit_claims (
  id uuid primary key default gen_random_uuid(),
  audit_id uuid not null references public.audits(id) on delete cascade,
  clause_ref text not null,
  category text not null default 'contradiction',
  severity text not null default 'high',
  confidence numeric not null default 0.9,
  needs_review boolean not null default false,
  title_en text not null,
  title_te text not null,
  explanation_en text not null,
  explanation_te text not null,
  contract_page int not null default 1,
  transcript_segment_id text
);

alter table public.audit_claims enable row level security;

drop policy if exists "audit_claims_owner_all" on public.audit_claims;
create policy "audit_claims_owner_all" on public.audit_claims
  for all using (
    exists (
      select 1 from public.audits a
      where a.id = audit_claims.audit_id and a.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.audits a
      where a.id = audit_claims.audit_id and a.user_id = auth.uid()
    )
  );

-- 4. transcript_segments
create table if not exists public.transcript_segments (
  id uuid primary key default gen_random_uuid(),
  audit_id uuid not null references public.audits(id) on delete cascade,
  speaker text not null,
  start_sec numeric not null default 0,
  end_sec numeric not null default 0,
  text_tenglish text not null,
  text_en text
);

alter table public.transcript_segments enable row level security;

drop policy if exists "transcript_segments_owner_all" on public.transcript_segments;
create policy "transcript_segments_owner_all" on public.transcript_segments
  for all using (
    exists (
      select 1 from public.audits a
      where a.id = transcript_segments.audit_id and a.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.audits a
      where a.id = transcript_segments.audit_id and a.user_id = auth.uid()
    )
  );

-- 5. audit_artifacts
create table if not exists public.audit_artifacts (
  id uuid primary key default gen_random_uuid(),
  audit_id uuid not null references public.audits(id) on delete cascade,
  kind text not null check (kind in ('raw_vision', 'raw_saaras', 'raw_audit', 'tts_audio')),
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.audit_artifacts enable row level security;

drop policy if exists "audit_artifacts_owner_all" on public.audit_artifacts;
create policy "audit_artifacts_owner_all" on public.audit_artifacts
  for all using (
    exists (
      select 1 from public.audits a
      where a.id = audit_artifacts.audit_id and a.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.audits a
      where a.id = audit_artifacts.audit_id and a.user_id = auth.uid()
    )
  );

-- 6. Private Storage Bucket (clauseguard-private)
insert into storage.buckets (id, name, public)
values ('clauseguard-private', 'clauseguard-private', false)
on conflict (id) do nothing;

drop policy if exists "storage_owner_select" on storage.objects;
create policy "storage_owner_select" on storage.objects
  for select using (
    bucket_id = 'clauseguard-private'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "storage_owner_insert" on storage.objects;
create policy "storage_owner_insert" on storage.objects
  for insert with check (
    bucket_id = 'clauseguard-private'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "storage_owner_delete" on storage.objects;
create policy "storage_owner_delete" on storage.objects
  for delete using (
    bucket_id = 'clauseguard-private'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
