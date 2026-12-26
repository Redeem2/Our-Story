create extension if not exists "pgcrypto";

create table if not exists settings (
  id uuid primary key default gen_random_uuid(),
  relationship_start_date date not null,
  partner_one_name text not null default 'R',
  partner_two_name text not null default 'F',
  default_theme text not null default 'Soft Blush',
  ambient_music_url text,
  updated_at timestamptz not null default now()
);

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_date date not null,
  subtitle text,
  theme_preset text not null default 'Soft Blush',
  accent_color text not null default '#c87979',
  font_pairing text not null default 'Cormorant Garamond / Manrope',
  ambient_effect text not null default 'floating-petals',
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists letters (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  title text not null default 'A letter for you',
  body_content text not null default '',
  author_name text not null default '',
  postscript text,
  wax_seal_color text not null default '#af6260',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists appreciation_cards (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  front_prompt text not null,
  back_message text not null,
  order_index integer not null default 0
);

create table if not exists media_items (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  file_url text not null,
  thumbnail_url text,
  media_type text not null check (media_type in ('image', 'video')),
  caption text,
  memory_date date,
  tags text[] not null default '{}',
  order_index integer not null default 0,
  created_at timestamptz not null default now()
);

alter table media_items add column if not exists storage_path text;
alter table media_items add column if not exists metadata jsonb not null default '{}'::jsonb;

alter table settings enable row level security;
alter table events enable row level security;
alter table letters enable row level security;
alter table appreciation_cards enable row level security;
alter table media_items enable row level security;

create policy "published events are public" on events for select using (is_published = true or auth.role() = 'authenticated');
create policy "published event letters are public" on letters for select using (exists (select 1 from events where events.id = letters.event_id and (events.is_published = true or auth.role() = 'authenticated')));
create policy "authenticated users manage events" on events for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated users manage letters" on letters for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated users manage media" on media_items for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated users manage settings" on settings for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "published cards are public" on appreciation_cards for select using (exists (select 1 from events where events.id = appreciation_cards.event_id and (events.is_published = true or auth.role() = 'authenticated')));
