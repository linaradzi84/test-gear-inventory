-- Run this in the Supabase SQL editor (Project > SQL Editor > New query)

-- Equipment table: one row per physical piece of test gear
create table equipment (
  id uuid primary key default gen_random_uuid(),
  asset_tag text unique not null,
  name text not null,
  category text not null,
  model text,
  serial_number text,
  status text not null default 'available' check (status in ('available', 'borrowed', 'maintenance')),
  calibration_due date,
  assigned_to text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Borrow/return records: one row per borrow event, returned_at is null while still out
create table borrow_records (
  id uuid primary key default gen_random_uuid(),
  equipment_id uuid not null references equipment(id) on delete cascade,
  borrower_name text not null,
  borrowed_at timestamptz not null default now(),
  expected_return_at date,
  returned_at timestamptz,
  notes text,
  created_by uuid references auth.users(id)
);

-- Keep updated_at current on every equipment edit
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger equipment_set_updated_at
before update on equipment
for each row execute function set_updated_at();

-- Row Level Security: any authenticated (logged-in) user can read/write.
-- This is intentionally simple for the MVP -- tighten with role-based
-- policies later (e.g. only managers can insert/update equipment).
alter table equipment enable row level security;
alter table borrow_records enable row level security;

create policy "Authenticated users can read equipment"
  on equipment for select
  to authenticated
  using (true);

create policy "Authenticated users can insert equipment"
  on equipment for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update equipment"
  on equipment for update
  to authenticated
  using (true);

create policy "Authenticated users can read borrow records"
  on borrow_records for select
  to authenticated
  using (true);

create policy "Authenticated users can insert borrow records"
  on borrow_records for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update borrow records"
  on borrow_records for update
  to authenticated
  using (true);
