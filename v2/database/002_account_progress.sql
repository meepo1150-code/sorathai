begin;
-- Supabase projects can grant RPC execution to named roles through default privileges.
revoke all on function public.sorathai_answer(text,text,integer) from public, anon;
create function public.sorathai_progress()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
begin
  if actor is null then raise exception 'authentication required'; end if;
  return (
    select jsonb_build_object(
      'lessonXp', coalesce(sum(r.xp), 0),
      'completedLessons', coalesce(jsonb_agg(r.objective order by r.objective), '[]'::jsonb)
    )
    from sorathai_private.lesson_rewards r
    where r.user_id = actor
  );
end;
$$;
revoke all on function public.sorathai_progress() from public, anon;
grant execute on function public.sorathai_progress() to authenticated;
commit;
