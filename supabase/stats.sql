-- סטטיסטיקה לאפליקציית "האולימפיאדה של רפאל": מונה כניסות ושמות משתמשים.
-- מריצים פעם אחת, אחרי setup.sql: Supabase → SQL Editor → New query → מדביקים → Run.
-- אפשר להריץ שוב בלי נזק.

-- 1) שמות משתמשים ותאריך הרשמה בטבלת ההתקדמות
alter table public.olympiad_progress add column if not exists username text;
alter table public.olympiad_progress add column if not exists created_at timestamptz not null default now();

-- save_progress מקבלת עכשיו גם שם משתמש (לא חובה). גרסאות ישנות של האפליקציה ממשיכות לעבוד.
drop function if exists public.save_progress(text, jsonb);
create or replace function public.save_progress(p_code text, p_data jsonb, p_user text default null)
returns timestamptz
language plpgsql
security definer
set search_path = public, extensions
as $$
declare ts timestamptz := now();
begin
  if p_code is null or length(p_code) < 20 then
    raise exception 'sync code too short';
  end if;
  if pg_column_size(p_data) > 300000 then
    raise exception 'progress data too large';
  end if;
  insert into public.olympiad_progress (code_hash, data, updated_at, username)
  values (encode(extensions.digest(p_code, 'sha256'), 'hex'), p_data, ts, left(p_user, 40))
  on conflict (code_hash) do update
    set data = excluded.data, updated_at = ts,
        username = coalesce(excluded.username, public.olympiad_progress.username);
  return ts;
end;
$$;
revoke all on function public.save_progress(text, jsonb, text) from public;
grant execute on function public.save_progress(text, jsonb, text) to anon;

-- 2) מונה כניסות: שורה אחת לכל מכשיר בכל יום, עם מספר הפתיחות.
--    המכשיר מזוהה במספר אקראי שהאפליקציה מגרילה. לא נשמרים כתובת IP או פרטים אישיים.
create table if not exists public.olympiad_visits (
  device   text not null,
  day      date not null default current_date,
  opens    int  not null default 1,
  username text,
  last_at  timestamptz not null default now(),
  primary key (device, day)
);
alter table public.olympiad_visits enable row level security;
revoke all on public.olympiad_visits from anon, authenticated;

create or replace function public.log_visit(p_device text, p_user text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_device is null or length(p_device) < 8 or length(p_device) > 64 then
    return;
  end if;
  insert into public.olympiad_visits (device, day, opens, username, last_at)
  values (p_device, current_date, 1, left(p_user, 40), now())
  on conflict (device, day) do update
    set opens = least(public.olympiad_visits.opens + 1, 10000),
        username = coalesce(excluded.username, public.olympiad_visits.username),
        last_at = now();
end;
$$;
revoke all on function public.log_visit(text, text) from public;
grant execute on function public.log_visit(text, text) to anon;

-- 3) תצוגות מוכנות. מופיעות ב-Table Editor. האפליקציה לא יכולה לקרוא אותן.
create or replace view public.stats_summary with (security_invoker = on) as
select
  (select count(*) from public.olympiad_progress)                                   as "חשבונות בסך הכל",
  (select count(*) from public.olympiad_progress where username is not null)        as "עם שם משתמש",
  (select count(distinct device) from public.olympiad_visits)                       as "מכשירים שנכנסו אי פעם",
  (select count(distinct device) from public.olympiad_visits where day = current_date) as "מכשירים היום",
  (select count(distinct device) from public.olympiad_visits where day > current_date - 7) as "מכשירים ב-7 ימים",
  (select coalesce(sum(opens),0) from public.olympiad_visits)                       as "פתיחות בסך הכל";

create or replace view public.stats_daily with (security_invoker = on) as
select day as "יום",
       count(*) as "מכשירים",
       count(username) as "מתוכם מחוברים",
       sum(opens) as "פתיחות"
from public.olympiad_visits
group by day
order by day desc;

create or replace view public.stats_users with (security_invoker = on) as
select coalesce(username, '(קוד סנכרון, בלי שם)') as "שם משתמש",
       created_at as "נרשם",
       updated_at as "פעילות אחרונה",
       (select count(*) from jsonb_object_keys(coalesce(data->'cards','{}'::jsonb))) as "כרטיסים שסומנו",
       (select count(*) from jsonb_object_keys(coalesce(data->'qa','{}'::jsonb)))    as "שאלות שנענו"
from public.olympiad_progress
order by updated_at desc;

revoke all on public.stats_summary, public.stats_daily, public.stats_users from anon, authenticated;
