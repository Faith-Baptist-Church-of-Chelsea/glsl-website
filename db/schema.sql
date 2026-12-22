-- Great Lakes Seedline assembly tracker.
-- One row per assembly stop and language. Safe to re-run.

create table if not exists tracker_events (
  id          uuid primary key default gen_random_uuid(),
  event_date  date        not null,
  state       char(2)     not null,
  city        text        not null default '',
  site        text        not null default '',   -- church or venue
  lang        text        not null,
  qty         integer     not null check (qty > 0),
  vol         integer     not null default 0 check (vol >= 0),
  logged_by   text        not null default '',
  notes       text        not null default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists tracker_events_date_idx on tracker_events (event_date desc);

-- A single row holding the year being counted and its goal.
create table if not exists tracker_config (
  id    boolean primary key default true check (id),
  year  integer not null,
  goal  integer not null check (goal > 0)
);

insert into tracker_config (id, year, goal)
values (true, 2027, 1500000)
on conflict (id) do nothing;
