-- סנכרון התקדמות לאפליקציית "האולימפיאדה של רפאל"
-- מריצים פעם אחת: Supabase → SQL Editor → New query → מדביקים → Run.
-- מתאים לתוכנית החינמית (Free). לא נדרשת התחברות או משתמשים.
-- כל מכשיר מזדהה בקוד סנכרון אקראי וארוך. הקוד נשמר בטבלה רק כ-hash (SHA-256).

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.olympiad_progress (
  code_hash  text primary key,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

-- אין גישה ישירה לטבלה מהאפליקציה: RLS פעיל ואין policies.
alter table public.olympiad_progress enable row level security;
revoke all on public.olympiad_progress from anon, authenticated;

-- קריאה: מחזירה את ההתקדמות של הקוד, או null אם אין.
create or replace function public.get_progress(p_code text)
returns jsonb
language sql
security definer
set search_path = public, extensions
as $$
  select data from public.olympiad_progress
  where code_hash = encode(extensions.digest(p_code, 'sha256'), 'hex')
    and length(p_code) >= 20;
$$;

-- שמירה: יוצרת או מעדכנת. מוגבל ל-300KB לרשומה.
create or replace function public.save_progress(p_code text, p_data jsonb)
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
  insert into public.olympiad_progress (code_hash, data, updated_at)
  values (encode(extensions.digest(p_code, 'sha256'), 'hex'), p_data, ts)
  on conflict (code_hash) do update set data = excluded.data, updated_at = ts;
  return ts;
end;
$$;

revoke all on function public.get_progress(text) from public;
revoke all on function public.save_progress(text, jsonb) from public;
grant execute on function public.get_progress(text) to anon;
grant execute on function public.save_progress(text, jsonb) to anon;
