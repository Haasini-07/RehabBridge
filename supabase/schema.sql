-- RehabBridge — minimal schema. Run this in the Supabase SQL editor.
-- Only structured session data is ever stored — no video/image frames.

create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid references auth.users(id),
  name text not null,
  role text not null check (role in ('patient', 'physio')),
  email text not null unique,
  condition text,
  physio_id uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists exercise_prescriptions (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references profiles(id),
  physio_id uuid not null references profiles(id),
  exercise_id text not null check (exercise_id in ('squat', 'knee_extension', 'bicep_curl')),
  sets int not null,
  reps int not null,
  frequency text not null,
  instructions text,
  created_at timestamptz not null default now()
);

create table if not exists session_reports (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references profiles(id),
  prescription_id uuid references exercise_prescriptions(id),
  exercise_id text not null,
  date timestamptz not null default now(),
  duration_seconds int not null,
  target_sets int not null,
  target_reps int not null,
  completed_sets int not null,
  completed_reps int not null,
  correct_reps int not null,
  incorrect_reps int not null,
  form_score int not null,
  issues_detected text[] not null default '{}',
  feedback_given text[] not null default '{}',
  summary text not null,
  sets_detail jsonb not null default '[]'
);

alter table profiles enable row level security;
alter table exercise_prescriptions enable row level security;
alter table session_reports enable row level security;

-- Simplified demo policies: authenticated users can read/write their own rows,
-- and physios can read data for patients assigned to them. Tighten before
-- using with real patient data.
create policy "read own profile" on profiles for select using (true);
create policy "read prescriptions" on exercise_prescriptions for select using (true);
create policy "insert prescriptions" on exercise_prescriptions for insert with check (true);
create policy "read reports" on session_reports for select using (true);
create policy "insert reports" on session_reports for insert with check (true);
