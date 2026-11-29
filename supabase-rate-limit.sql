-- Suggestion box rate limit. NOT YET APPLIED: run this once in the Supabase SQL editor.
-- 5 suggestions per sender per hour, 200 per hour overall.
-- Sender = signed-in user id, else the client IP from the request headers. Only a salted
-- SHA-256 hash is stored, never the IP itself. The app shows "try again later" when this fires.

alter table public.suggestions add column if not exists sender_hash text;
create index if not exists suggestions_sender_recent_idx on public.suggestions (sender_hash, created_at desc);

create or replace function public.suggestions_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  headers jsonb := coalesce(nullif(current_setting('request.headers', true), '')::jsonb, '{}'::jsonb);
  sender text := coalesce(
    auth.uid()::text,
    nullif(headers->>'cf-connecting-ip', ''),
    nullif(trim(split_part(headers->>'x-forwarded-for', ',', 1)), ''),
    'unknown');
begin
  new.sender_hash := encode(extensions.digest('bhojan-suggest:' || sender, 'sha256'), 'hex');
  if (select count(*) from public.suggestions s
        where s.sender_hash = new.sender_hash and s.created_at > now() - interval '1 hour') >= 5 then
    raise exception 'rate_limited' using errcode = 'P0001', hint = 'per_sender';
  end if;
  if (select count(*) from public.suggestions s where s.created_at > now() - interval '1 hour') >= 200 then
    raise exception 'rate_limited' using errcode = 'P0001', hint = 'global';
  end if;
  return new;
end;
$$;

revoke all on function public.suggestions_rate_limit() from public, anon, authenticated;

drop trigger if exists suggestions_rate_limit on public.suggestions;
create trigger suggestions_rate_limit before insert on public.suggestions
  for each row execute function public.suggestions_rate_limit();

-- Check after running (should insert 5, then fail on the 6th, then roll back):
-- begin;
--   set local role anon;
--   select set_config('request.headers', '{"x-forwarded-for":"203.0.113.7"}', true);
--   insert into public.suggestions (kind, message) select 'dish', 'rate limit test ' || g from generate_series(1, 5) g;
--   insert into public.suggestions (kind, message) values ('dish', 'sixth should fail');
-- rollback;
