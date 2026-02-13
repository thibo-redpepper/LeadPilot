create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (btrim(name) <> ''),
  phone text not null check (btrim(phone) <> ''),
  email text not null default '',
  company text not null default '',
  source text not null default '',
  notes text not null default '',
  stage text not null default 'Leads',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists leads_stage_idx on public.leads (stage);
create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_updated_at_idx on public.leads (updated_at desc);
create index if not exists leads_phone_idx on public.leads (phone);
create index if not exists leads_email_idx on public.leads (lower(email));

create table if not exists public.pipeline_stages (
  name text primary key check (btrim(name) <> ''),
  position integer not null check (position >= 0)
);

create unique index if not exists pipeline_stages_position_idx on public.pipeline_stages (position);

create table if not exists public.webhooks (
  id uuid primary key default gen_random_uuid(),
  name text not null check (btrim(name) <> ''),
  source text not null check (btrim(source) <> ''),
  token text not null unique check (btrim(token) <> ''),
  created_at timestamptz not null default now(),
  rotated_at timestamptz null
);

create index if not exists webhooks_created_at_idx on public.webhooks (created_at desc);

create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  webhook_id uuid not null references public.webhooks(id) on delete cascade,
  status text not null check (status in ('received', 'error')),
  message text not null default '',
  lead_id uuid null references public.leads(id) on delete set null,
  payload text not null default '',
  received_at timestamptz not null default now()
);

create index if not exists webhook_events_webhook_id_idx on public.webhook_events (webhook_id);
create index if not exists webhook_events_received_at_idx on public.webhook_events (received_at desc);
create index if not exists webhook_events_status_received_at_idx on public.webhook_events (status, received_at desc);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  owner text not null default 'Onbekend',
  status text not null default 'sales_overdracht' check (status in ('ongelezen', 'sales_overdracht', 'review_nodig', 'lost')),
  unread_count integer not null default 0 check (unread_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_activity_at timestamptz not null default now()
);

create index if not exists conversations_lead_id_idx on public.conversations (lead_id);
create index if not exists conversations_last_activity_idx on public.conversations (last_activity_at desc);
create index if not exists conversations_status_idx on public.conversations (status);
create index if not exists conversations_unread_count_idx on public.conversations (unread_count) where unread_count > 0;

create table if not exists public.conversation_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  direction text not null check (direction in ('in', 'out')),
  channel text not null check (btrim(channel) <> ''),
  text text not null default '',
  subject text not null default '',
  sender text not null default '',
  recipient text not null default '',
  at timestamptz not null default now(),
  is_read boolean not null default false
);

create index if not exists conversation_messages_conversation_idx on public.conversation_messages (conversation_id);
create index if not exists conversation_messages_at_idx on public.conversation_messages (at desc);
create index if not exists conversation_messages_conversation_at_idx on public.conversation_messages (conversation_id, at desc);

create table if not exists public.app_runtime_config (
  app text not null default 'LeadPilot' check (btrim(app) <> ''),
  key text not null check (btrim(key) <> ''),
  value text not null default '',
  is_secret boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (app, key)
);

create index if not exists app_runtime_config_app_idx on public.app_runtime_config (app);

drop trigger if exists set_leads_updated_at on public.leads;
create trigger set_leads_updated_at
before update on public.leads
for each row execute function public.set_updated_at();

drop trigger if exists set_conversations_updated_at on public.conversations;
create trigger set_conversations_updated_at
before update on public.conversations
for each row execute function public.set_updated_at();

drop trigger if exists set_app_runtime_config_updated_at on public.app_runtime_config;
create trigger set_app_runtime_config_updated_at
before update on public.app_runtime_config
for each row execute function public.set_updated_at();

alter table public.leads enable row level security;
alter table public.pipeline_stages enable row level security;
alter table public.webhooks enable row level security;
alter table public.webhook_events enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_messages enable row level security;
alter table public.app_runtime_config enable row level security;

revoke all on table public.leads from anon, authenticated;
revoke all on table public.pipeline_stages from anon, authenticated;
revoke all on table public.webhooks from anon, authenticated;
revoke all on table public.webhook_events from anon, authenticated;
revoke all on table public.conversations from anon, authenticated;
revoke all on table public.conversation_messages from anon, authenticated;
revoke all on table public.app_runtime_config from anon, authenticated;

insert into public.pipeline_stages (name, position)
values
  ('Leads', 0),
  ('Voicemail 1', 1),
  ('Voicemail 2', 2),
  ('Afspraak ingepland', 3)
on conflict (name) do nothing;

insert into public.app_runtime_config (app, key, value, is_secret)
values
  ('LeadPilot', 'TWILIO_ACCOUNT_SID', '', true),
  ('LeadPilot', 'TWILIO_AUTH_TOKEN', '', true),
  ('LeadPilot', 'TWILIO_FROM_NUMBER', '', false),
  ('LeadPilot', 'AGENT_PHONE', '', false),
  ('LeadPilot', 'OUTBOUND_CALLER_ID', '', false),
  ('LeadPilot', 'SMS_FROM_NUMBER', '', false),
  ('LeadPilot', 'PUBLIC_BASE_URL', '', false),
  ('LeadPilot', 'MAILGUN_API_KEY', '', true),
  ('LeadPilot', 'MAILGUN_DOMAIN', '', false),
  ('LeadPilot', 'MAILGUN_FROM', '', false),
  ('LeadPilot', 'BRIDGE_SHARED_SECRET', '', true),
  ('LeadPilot', 'PROJECT_A_ACTIONS_URL', '', false),
  ('LeadPilot', 'PROJECT_A_ACTIONS_TOKEN', '', true),
  ('LeadPilot', 'FOLLOWUP_ENGINE_INTERVAL_MS', '300000', false)
on conflict (app, key) do nothing;
