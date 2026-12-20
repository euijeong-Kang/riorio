begin;
lock table public.christmas_reservations_2026, public.christmas_waitlist_2026 in share row exclusive mode;
do $$
declare
  function_oid regprocedure;
  definition text;
  updated_definition text;
  slot_lock text := 'perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_date::text || '':'' || p_time::text, 1));';
begin
  foreach function_oid in array array[
    'public.christmas_reservation_create_2026(uuid,date,time,smallint,smallint,text,text)'::regprocedure,
    'public.christmas_waitlist_create_2026(uuid,date,time,smallint,text,text)'::regprocedure
  ] loop
    select pg_catalog.pg_get_functiondef(function_oid) into definition;
    updated_definition := replace(definition, slot_lock, case when function_oid = 'public.christmas_reservation_create_2026(uuid,date,time,smallint,smallint,text,text)'::regprocedure then 'if p_date = date ''2026-12-24'' then return ''closed''; end if;' else 'if p_date = date ''2026-12-24'' then return pg_catalog.jsonb_build_object(''status'', ''closed''); end if;' end || E'\n  ' || slot_lock);
    if updated_definition = definition then raise exception 'Slot lock not found in %', function_oid; end if;
    execute updated_definition;
  end loop;
  select pg_catalog.pg_get_functiondef('public.christmas_reservation_availability_2026(date,smallint)'::regprocedure) into definition;
  updated_definition := replace(definition, 'p_date not in (''2026-12-24'', ''2026-12-25'')', 'p_date not in (''2026-12-25'')');
  if updated_definition = definition then raise exception 'Availability date validation not found'; end if;
  execute updated_definition;
end $$;
commit;
