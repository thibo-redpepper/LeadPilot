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

-- Safe defaults for UUID primary keys.
alter table if exists public.leads
  alter column id set default gen_random_uuid();

alter table if exists public.webhooks
  alter column id set default gen_random_uuid();

alter table if exists public.webhook_events
  alter column id set default gen_random_uuid();

alter table if exists public.conversations
  alter column id set default gen_random_uuid();

alter table if exists public.conversation_messages
  alter column id set default gen_random_uuid();

-- Lightweight data quality constraints.
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'leads_name_not_blank' and conrelid = 'public.leads'::regclass
  ) then
    alter table public.leads
      add constraint leads_name_not_blank check (btrim(name) <> '');
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'leads_phone_not_blank' and conrelid = 'public.leads'::regclass
  ) then
    alter table public.leads
      add constraint leads_phone_not_blank check (btrim(phone) <> '');
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'pipeline_stages_name_not_blank' and conrelid = 'public.pipeline_stages'::regclass
  ) then
    alter table public.pipeline_stages
      add constraint pipeline_stages_name_not_blank check (btrim(name) <> '');
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'webhooks_name_not_blank' and conrelid = 'public.webhooks'::regclass
  ) then
    alter table public.webhooks
      add constraint webhooks_name_not_blank check (btrim(name) <> '');
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'webhooks_source_not_blank' and conrelid = 'public.webhooks'::regclass
  ) then
    alter table public.webhooks
      add constraint webhooks_source_not_blank check (btrim(source) <> '');
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'webhooks_token_not_blank' and conrelid = 'public.webhooks'::regclass
  ) then
    alter table public.webhooks
      add constraint webhooks_token_not_blank check (btrim(token) <> '');
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'conversation_messages_channel_not_blank' and conrelid = 'public.conversation_messages'::regclass
  ) then
    alter table public.conversation_messages
      add constraint conversation_messages_channel_not_blank check (btrim(channel) <> '');
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'app_runtime_config_app_not_blank' and conrelid = 'public.app_runtime_config'::regclass
  ) then
    alter table public.app_runtime_config
      add constraint app_runtime_config_app_not_blank check (btrim(app) <> '');
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'app_runtime_config_key_not_blank' and conrelid = 'public.app_runtime_config'::regclass
  ) then
    alter table public.app_runtime_config
      add constraint app_runtime_config_key_not_blank check (btrim(key) <> '');
  end if;
end;
$$;

-- Query performance hardening for common filters/sorts.
create index if not exists leads_updated_at_idx on public.leads (updated_at desc);
create index if not exists conversations_status_idx on public.conversations (status);
create index if not exists conversations_unread_count_idx on public.conversations (unread_count)
  where unread_count > 0;
create index if not exists conversation_messages_conversation_at_idx
  on public.conversation_messages (conversation_id, at desc);
create index if not exists webhook_events_status_received_at_idx
  on public.webhook_events (status, received_at desc);

-- Keep updated_at managed at the database level.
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

-- Security hardening: app should use service role only.
alter table if exists public.leads enable row level security;
alter table if exists public.pipeline_stages enable row level security;
alter table if exists public.webhooks enable row level security;
alter table if exists public.webhook_events enable row level security;
alter table if exists public.conversations enable row level security;
alter table if exists public.conversation_messages enable row level security;
alter table if exists public.app_runtime_config enable row level security;

revoke all on table public.leads from anon, authenticated;
revoke all on table public.pipeline_stages from anon, authenticated;
revoke all on table public.webhooks from anon, authenticated;
revoke all on table public.webhook_events from anon, authenticated;
revoke all on table public.conversations from anon, authenticated;
revoke all on table public.conversation_messages from anon, authenticated;
revoke all on table public.app_runtime_config from anon, authenticated;
