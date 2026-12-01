-- Apply to a Supabase staging database with auth.uid() and the authenticated role.
begin;
create schema sorathai_private;
revoke all on schema sorathai_private from public;
create table sorathai_private.releases (
  id text primary key,
  created_at timestamptz not null default now()
);
create table sorathai_private.active_catalog (
  singleton boolean primary key default true check (singleton),
  release_id text not null references sorathai_private.releases
);
create table sorathai_private.lessons (
  release_id text not null references sorathai_private.releases,
  objective text not null,
  discipline text not null,
  copy jsonb not null check (copy ?& array['en','th']),
  source_ref text not null,
  answer smallint not null check (answer in (0,1)),
  primary key (release_id,objective)
);
create table sorathai_private.prerequisites (
  release_id text not null,
  objective text not null,
  required text not null check (objective <> required),
  primary key (release_id,objective,required),
  foreign key (release_id,objective) references sorathai_private.lessons,
  foreign key (release_id,required) references sorathai_private.lessons
);
create table sorathai_private.lesson_rewards (
  user_id uuid not null references auth.users on delete cascade,
  objective text not null,
  release_id text not null,
  xp smallint not null check (xp=25),
  awarded_at timestamptz not null default now(),
  primary key (user_id,objective),
  foreign key (release_id,objective) references sorathai_private.lessons
);
alter table sorathai_private.lesson_rewards enable row level security;
-- The RPC is the only client writer. No birth, journal, device time or XP parameter.
create function public.sorathai_answer(release text, lesson text, choice integer)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  granted integer;
begin
  if actor is null then raise exception 'authentication required'; end if;
  perform 1 from sorathai_private.active_catalog where release_id=release for share;
  if not found then raise exception 'refresh catalog'; end if;
  insert into sorathai_private.lesson_rewards(user_id,objective,release_id,xp)
  select actor,l.objective,l.release_id,25 from sorathai_private.lessons l
  where l.release_id=release and l.objective=lesson and l.answer=choice
    and not exists (
      select 1 from sorathai_private.prerequisites p
      where p.release_id=release and p.objective=lesson
        and not exists (select 1 from sorathai_private.lesson_rewards r
                        where r.user_id=actor and r.objective=p.required)
    )
  on conflict (user_id,objective) do nothing returning xp into granted;
  return coalesce(granted,0);
end;
$$;
revoke all on function public.sorathai_answer(text,text,integer) from public;
grant execute on function public.sorathai_answer(text,text,integer) to authenticated;
commit;
