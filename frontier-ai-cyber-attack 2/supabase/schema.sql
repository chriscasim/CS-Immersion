create table if not exists public.assessment_sessions (
  id text primary key,
  name text not null check (char_length(name) between 1 and 80),
  status text not null default 'WAITING' check (status in ('WAITING', 'OPEN', 'CLOSED', 'REVEALED')),
  accepting_responses boolean not null default false,
  results_revealed boolean not null default false,
  response_count integer not null default 0 check (response_count >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.assessment_responses (
  id uuid primary key,
  session_id text not null references public.assessment_sessions(id) on delete cascade,
  anonymous_participant_id text not null,
  answers jsonb not null,
  visibility_delta numeric,
  coverage_delta numeric,
  imbalance numeric,
  persona text check (persona is null or persona in ('RESILIENT_SENTINEL', 'EXPOSED_OBSERVER', 'SHIELDED_BLINDSPOT', 'HIDDEN_EXPOSURE', 'BALANCED_OPERATOR')),
  created_at timestamptz not null default now(),
  unique (session_id, anonymous_participant_id)
);

create index if not exists assessment_responses_session_created_idx
  on public.assessment_responses (session_id, created_at);

alter table public.assessment_sessions enable row level security;
alter table public.assessment_responses enable row level security;

drop policy if exists "Public session state is readable" on public.assessment_sessions;
create policy "Public session state is readable"
  on public.assessment_sessions for select
  to anon, authenticated
  using (true);

-- Response rows intentionally have no anon/authenticated SELECT policy.
-- The server-only service role performs writes and aggregate reads.

create or replace function public.increment_assessment_response_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.assessment_sessions
  set response_count = response_count + 1
  where id = new.session_id;
  return new;
end;
$$;

drop trigger if exists assessment_response_count_after_insert on public.assessment_responses;
create trigger assessment_response_count_after_insert
after insert on public.assessment_responses
for each row execute function public.increment_assessment_response_count();

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'assessment_sessions'
  ) then
    alter publication supabase_realtime add table public.assessment_sessions;
  end if;
end $$;
