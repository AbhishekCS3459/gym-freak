-- Flex Fitness App: Row-Level Security & Storage Policies

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.trainers enable row level security;
alter table public.workouts enable row level security;
alter table public.exercises enable row level security;
alter table public.expert_tips enable row level security;
alter table public.programs enable row level security;
alter table public.program_days enable row level security;
alter table public.program_enrolments enable row level security;
alter table public.workout_bookmarks enable row level security;
alter table public.workout_logs enable row level security;

-- Profiles policies
drop policy if exists "Profiles select own or admin" on public.profiles;
create policy "Profiles select own or admin"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Profiles insert own" on public.profiles;
create policy "Profiles insert own"
  on public.profiles for insert
  with check (auth.uid() = id and role = 'member');

drop policy if exists "Profiles update own non-privileged" on public.profiles;
create policy "Profiles update own non-privileged"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (
    public.is_admin()
    or (
      auth.uid() = id
      and role = (select p.role from public.profiles p where p.id = auth.uid())
    )
  );

-- Catalog read policies (public / authenticated)
drop policy if exists "Trainers public read" on public.trainers;
create policy "Trainers public read" on public.trainers for select using (true);
drop policy if exists "Trainers admin write" on public.trainers;
create policy "Trainers admin write" on public.trainers for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Workouts public read" on public.workouts;
create policy "Workouts public read" on public.workouts for select using (true);
drop policy if exists "Workouts admin write" on public.workouts;
create policy "Workouts admin write" on public.workouts for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Exercises public read" on public.exercises;
create policy "Exercises public read" on public.exercises for select using (true);
drop policy if exists "Exercises admin write" on public.exercises;
create policy "Exercises admin write" on public.exercises for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Expert tips public read" on public.expert_tips;
create policy "Expert tips public read" on public.expert_tips for select using (true);
drop policy if exists "Expert tips admin write" on public.expert_tips;
create policy "Expert tips admin write" on public.expert_tips for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Programs public read" on public.programs;
create policy "Programs public read" on public.programs for select using (true);
drop policy if exists "Programs admin write" on public.programs;
create policy "Programs admin write" on public.programs for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Program days public read" on public.program_days;
create policy "Program days public read" on public.program_days for select using (true);
drop policy if exists "Program days admin write" on public.program_days;
create policy "Program days admin write" on public.program_days for all
  using (public.is_admin()) with check (public.is_admin());

-- User-scoped tables
drop policy if exists "Bookmarks user own" on public.workout_bookmarks;
create policy "Bookmarks user own" on public.workout_bookmarks for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Workout logs user own" on public.workout_logs;
create policy "Workout logs user own" on public.workout_logs for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Enrolments user own" on public.program_enrolments;
create policy "Enrolments user own" on public.program_enrolments for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Storage buckets
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('fitness-media', 'fitness-media', true)
on conflict (id) do nothing;

-- Storage policies
drop policy if exists "Avatars public read" on storage.objects;
create policy "Avatars public read"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "Avatars user upload" on storage.objects;
create policy "Avatars user upload"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Avatars user update" on storage.objects;
create policy "Avatars user update"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Fitness media public read" on storage.objects;
create policy "Fitness media public read"
  on storage.objects for select
  using (bucket_id = 'fitness-media');

drop policy if exists "Fitness media admin write" on storage.objects;
create policy "Fitness media admin write"
  on storage.objects for all
  using (bucket_id = 'fitness-media' and public.is_admin())
  with check (bucket_id = 'fitness-media' and public.is_admin());
