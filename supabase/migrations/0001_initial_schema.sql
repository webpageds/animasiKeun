-- AnimaSiKeun! foundation schema (Supabase PostgreSQL)
create extension if not exists pgcrypto;
do $$ begin
  create type public.project_status as enum ('draft','scripting','storyboarding','generating_assets','animating','voice_processing','rendering','completed','failed');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.asset_type as enum ('image','audio','video','font','other');
exception when duplicate_object then null; end $$;
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text, avatar_url text,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  prompt text, video_mode text not null default 'cartoon' check (video_mode in ('cartoon','explainer','motion','hybrid')),
  aspect_ratio text not null default '9:16' check (aspect_ratio in ('9:16','16:9','1:1')),
  duration_seconds integer not null default 30 check (duration_seconds between 1 and 900),
  status public.project_status not null default 'draft', thumbnail_path text, output_path text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.scenes (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects(id) on delete cascade,
  sequence integer not null check (sequence > 0), title text, duration_seconds numeric(8,2) not null default 10 check (duration_seconds > 0),
  narration text, visual_prompt text, engine text not null default 'motion' check (engine in ('motion','video_ai','hybrid')),
  settings jsonb not null default '{}'::jsonb, created_at timestamptz not null default now(), unique(project_id, sequence)
);
create table if not exists public.characters (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  name text not null, description text, voice_provider text, voice_id text,
  visual_profile jsonb not null default '{}'::jsonb, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade, asset_type public.asset_type not null,
  storage_path text not null, file_name text not null, mime_type text, size_bytes bigint check (size_bytes is null or size_bytes >= 0),
  metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
create table if not exists public.credit_wallets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  balance integer not null default 0 check (balance >= 0), updated_at timestamptz not null default now()
);
create table if not exists public.credit_transactions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  amount integer not null check (amount <> 0),
  transaction_type text not null check (transaction_type in ('grant','purchase','reservation','charge','refund','adjustment')),
  reference_id uuid, description text, created_at timestamptz not null default now()
);
create table if not exists public.render_jobs (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'queued' check (status in ('queued','processing','completed','failed','cancelled')),
  progress integer not null default 0 check (progress between 0 and 100), provider text, provider_job_id text,
  output_path text, error_message text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists projects_user_updated_idx on public.projects(user_id, updated_at desc);
create index if not exists scenes_project_sequence_idx on public.scenes(project_id, sequence);
create index if not exists assets_user_created_idx on public.assets(user_id, created_at desc);
create index if not exists render_jobs_user_created_idx on public.render_jobs(user_id, created_at desc);
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;
drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists projects_updated_at on public.projects;
create trigger projects_updated_at before update on public.projects for each row execute function public.set_updated_at();
drop trigger if exists characters_updated_at on public.characters;
create trigger characters_updated_at before update on public.characters for each row execute function public.set_updated_at();
drop trigger if exists credit_wallets_updated_at on public.credit_wallets;
create trigger credit_wallets_updated_at before update on public.credit_wallets for each row execute function public.set_updated_at();
drop trigger if exists render_jobs_updated_at on public.render_jobs;
create trigger render_jobs_updated_at before update on public.render_jobs for each row execute function public.set_updated_at();
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
 insert into public.profiles(id,display_name,avatar_url)
 values(new.id,coalesce(new.raw_user_meta_data->>'name',split_part(new.email,'@',1)),new.raw_user_meta_data->>'avatar_url');
 insert into public.credit_wallets(user_id,balance) values(new.id,0);
 return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.scenes enable row level security;
alter table public.characters enable row level security;
alter table public.assets enable row level security;
alter table public.credit_wallets enable row level security;
alter table public.credit_transactions enable row level security;
alter table public.render_jobs enable row level security;
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles for select using (auth.uid() = id);
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists projects_select_own on public.projects;
create policy projects_select_own on public.projects for select using (auth.uid() = user_id);
drop policy if exists projects_insert_own on public.projects;
create policy projects_insert_own on public.projects for insert with check (auth.uid() = user_id);
drop policy if exists projects_update_own on public.projects;
create policy projects_update_own on public.projects for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists projects_delete_own on public.projects;
create policy projects_delete_own on public.projects for delete using (auth.uid() = user_id);
drop policy if exists scenes_access_own_project on public.scenes;
create policy scenes_access_own_project on public.scenes for all using (exists(select 1 from public.projects p where p.id=project_id and p.user_id=auth.uid())) with check (exists(select 1 from public.projects p where p.id=project_id and p.user_id=auth.uid()));
drop policy if exists characters_crud_own on public.characters;
create policy characters_crud_own on public.characters for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
drop policy if exists assets_crud_own on public.assets;
create policy assets_crud_own on public.assets for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
drop policy if exists wallet_select_own on public.credit_wallets;
create policy wallet_select_own on public.credit_wallets for select using(auth.uid()=user_id);
drop policy if exists transactions_select_own on public.credit_transactions;
create policy transactions_select_own on public.credit_transactions for select using(auth.uid()=user_id);
drop policy if exists render_jobs_select_own on public.render_jobs;
create policy render_jobs_select_own on public.render_jobs for select using(auth.uid()=user_id);
-- Wallet and ledger writes intentionally have no client-side policies.