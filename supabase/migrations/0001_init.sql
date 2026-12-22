-- [FIXED LIST] 
create type event_type as enum ('food', 'crafts', 'thrift', 'seasonal_event', 'mixed');
create type slot_status as enum ('open', 'almost_full', 'closed');
create type review_status as enum ('pending', 'approved', 'rejected');

-- [EVENTS TABLE]
create table public.events (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique,
  name            text not null,
  organizer       text not null,
  type            event_type not null,
  region          text not null default 'Metro Manila',
  city            text not null,
  venue           text not null,
  start_at        timestamptz not null,
  end_at          timestamptz not null,
  daily_hours     text,
  fee_min         integer check (fee_min >= 0),
  fee_max         integer,
  apply_deadline  timestamptz,
  slot_status     slot_status not null default 'open',
  requirements    text[] not null default '{}',
  apply_url       text,
  social_url      text,
  image_urls      text[] not null default '{}',
  status          review_status not null default 'pending',
  contact_email   text not null,
  edit_token      uuid not null default gen_random_uuid(),
  created_at      timestamptz not null default now(),

  constraint end_after_start check (end_at >= start_at),
  constraint fee_range check (fee_min is null or fee_max is null or fee_max >= fee_min)
);

-- STOP ORGANIZER from submitting TWICE 
create unique index events_no_dupes
    on public.events(
      lower(contact_email),
        lower(name),
        start_at
      );

-- [SECURITY] = row level security 
alter table public.events enable row level security; 

-- [USER + ADMIN] Anyone can read APPROVED events only 
create policy "Anyone can read approved events"
  on public.events for select 
  to anon, authenticated 
  using (status = 'approved');

-- The Public can only see these columns (no emails, no edit links)
revoke select, insert, delete on public.events from anon, authenticated;
grant select(
    id, 
    slug,
    name,
    organizer, 
    type,
    region,
    city,
    venue, 
    start_at,
    end_at, 
    daily_hours,
    fee_min,
    fee_max, 
    apply_deadline,
    slot_status,
    requirements,
    apply_url,
    social_url,
    image_urls,
    status,
    created_at
) on public.events to anon, authenticated;

-- [ADMIN] = Trusted admin (Admin + organizer forms) can manage events 
grant select, insert, update, delete on public.events to service_role;

--- SAMPLE! DELETE BEFORE LAUNCH!
insert into public.events(
    slug, 
    name, 
    organizer,
    type,
    city,
    venue,
    start_at,
    end_at,
    fee_min,
    fee_max,
    apply_deadline,
    slot_status,
    requirements,
    apply_url,
    status,
    contact_email
)
values
    ('sample-happening-now', 'Sample bazaar happening now', 'Sample organizer', 'mixed',
   'Makati', 'Sample mall', now() - interval '2 hours', now() + interval '6 hours',
   800, 1500, now() - interval '3 days', 'closed', array['DTI permit', 'Own table'],
   'https://forms.gle/example1', 'approved', 'test@example.com'),

  ('sample-soon', 'Sample thrift pop-up', 'Sample organizer', 'thrift',
   'Quezon City', 'Sample hall', now() + interval '2 days', now() + interval '2 days 8 hours',
   600, 600, now() + interval '1 day', 'open', array['Clean items on racks'],
   'https://forms.gle/example2', 'approved', 'test@example.com'),

  ('sample-pending', 'Sample pending fair', 'Sample organizer', 'crafts',
   'Pasig', 'Sample center', now() + interval '20 days', now() + interval '21 days',
   null, null, null, 'open', '{}',
   null, 'pending', 'test@example.com');


