create extension if not exists "pgcrypto";

do $$
begin
  if not exists (select 1 from pg_type where typname = 'prompt_tool') then
    create type public.prompt_tool as enum ('chatgpt', 'midjourney', 'claude', 'suno', 'runway', 'other');
  end if;

  if not exists (select 1 from pg_type where typname = 'prompt_content_type') then
    create type public.prompt_content_type as enum ('image', 'video', 'music', 'website', 'text', 'other');
  end if;

  if not exists (select 1 from pg_type where typname = 'prompt_event_type') then
    create type public.prompt_event_type as enum ('view', 'save', 'use_click', 'purchase');
  end if;
end $$;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text not null,
  is_creator boolean not null default true,
  stripe_account_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.prompts (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  body_text text not null,
  description text,
  tool public.prompt_tool not null,
  tool_other_label text,
  content_type public.prompt_content_type not null,
  tags text[] not null default '{}',
  is_paid boolean not null default false,
  price_cents integer,
  slug text unique not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint paid_prompt_requires_price check (
    (is_paid = false and price_cents is null) or
    (is_paid = true and price_cents is not null and price_cents > 0)
  )
);

create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists public.saved_prompts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  prompt_id uuid not null references public.prompts(id) on delete cascade,
  collection_id uuid references public.collections(id) on delete set null,
  saved_at timestamptz not null default now(),
  unique (user_id, prompt_id)
);

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  prompt_id uuid not null references public.prompts(id) on delete cascade,
  stripe_payment_intent_id text not null unique,
  amount_cents integer not null,
  created_at timestamptz not null default now(),
  unique (user_id, prompt_id)
);

create table if not exists public.prompt_events (
  id uuid primary key default gen_random_uuid(),
  prompt_id uuid not null references public.prompts(id) on delete cascade,
  event_type public.prompt_event_type not null,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists prompts_set_updated_at on public.prompts;
create trigger prompts_set_updated_at
before update on public.prompts
for each row execute function public.set_updated_at();

alter table public.users enable row level security;
alter table public.prompts enable row level security;
alter table public.collections enable row level security;
alter table public.saved_prompts enable row level security;
alter table public.purchases enable row level security;
alter table public.prompt_events enable row level security;

create policy "users can read own profile"
on public.users for select
using (auth.uid() = id);

create policy "users can insert own profile"
on public.users for insert
with check (auth.uid() = id);

create policy "users can update own profile"
on public.users for update
using (auth.uid() = id);

create policy "public can read prompts"
on public.prompts for select
using (true);

create policy "creators can insert own prompts"
on public.prompts for insert
with check (auth.uid() = creator_id);

create policy "creators can update own prompts"
on public.prompts for update
using (auth.uid() = creator_id);

create policy "creators can delete own prompts"
on public.prompts for delete
using (auth.uid() = creator_id);

create policy "users can manage own collections"
on public.collections for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "users can manage own saved prompts"
on public.saved_prompts for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "users can read own purchases"
on public.purchases for select
using (auth.uid() = user_id);

create policy "service role manages purchases"
on public.purchases for insert
with check (auth.role() = 'service_role');

create policy "service role logs events"
on public.prompt_events for insert
with check (auth.role() = 'service_role');

create policy "creators can read their prompt events"
on public.prompt_events for select
using (
  exists (
    select 1
    from public.prompts
    where prompts.id = prompt_events.prompt_id
      and prompts.creator_id = auth.uid()
  )
);

create or replace function public.get_prompt_for_viewer(prompt_slug text, viewer_id uuid default null)
returns table (
  id uuid,
  creator_id uuid,
  creator_name text,
  title text,
  body_text text,
  preview_text text,
  description text,
  tool public.prompt_tool,
  tool_other_label text,
  content_type public.prompt_content_type,
  tags text[],
  is_paid boolean,
  price_cents integer,
  slug text,
  created_at timestamptz,
  updated_at timestamptz,
  is_unlocked boolean
)
language sql
security definer
set search_path = public
as $$
  with prompt_record as (
    select
      p.*,
      u.display_name as creator_name,
      exists (
        select 1
        from public.purchases pu
        where pu.prompt_id = p.id
          and pu.user_id = viewer_id
      ) as has_purchase
    from public.prompts p
    join public.users u on u.id = p.creator_id
    where p.slug = prompt_slug
    limit 1
  )
  select
    id,
    creator_id,
    creator_name,
    title,
    case
      when is_paid = false or has_purchase or creator_id = viewer_id then body_text
      else null
    end as body_text,
    array_to_string((string_to_array(body_text, ' '))[1:15], ' ') as preview_text,
    description,
    tool,
    tool_other_label,
    content_type,
    tags,
    is_paid,
    price_cents,
    slug,
    created_at,
    updated_at,
    (is_paid = false or has_purchase or creator_id = viewer_id) as is_unlocked
  from prompt_record;
$$;

grant execute on function public.get_prompt_for_viewer(text, uuid) to anon, authenticated;
