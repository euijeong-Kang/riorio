\set ON_ERROR_STOP on
begin;
insert into auth.users values ('00000000-0000-0000-0000-000000000001');
insert into public.christmas_reservations_2026 (id, request_key, reservation_date, reservation_time, table_number, guests, pairing_guests, name, phone, course_price, pairing_price, deposit_per_guest, transfer_deadline)
values ('00000000-0000-4000-8000-000000000100', '00000000-0000-4000-8000-000000000101', '2026-12-24', '11:00', 1, 2, 0, 'Fixture', '01000000000', 120000, 40000, 30000, now());
do $$ begin
  if has_function_privilege('anon', 'public.christmas_reservation_admin_edit_2026(uuid,jsonb,date,time,smallint,smallint,text,text,text)', 'execute') then raise exception 'anonymous edit access'; end if;
end $$;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', true);
set local role authenticated;
do $$ declare result text; history_count integer; expected jsonb := '{"date":"2026-12-24","time":"11:00","guests":2,"pairing_guests":0,"name":"Fixture","phone":"01000000000"}'::jsonb; begin
  result := public.christmas_reservation_admin_edit_2026('00000000-0000-4000-8000-000000000100', expected, '2026-12-25', '13:00', 3::smallint, 1::smallint, 'Fixture', '01000000000', 'Customer request');
  if result <> 'updated' then raise exception 'expected update, got %', result; end if;
  result := public.christmas_reservation_admin_edit_2026('00000000-0000-4000-8000-000000000100', expected, '2026-12-25', '13:00', 3::smallint, 1::smallint, 'Fixture', '01000000000', 'Customer request');
  if result <> 'conflict' then raise exception 'expected conflict, got %', result; end if;
  select count(*) into history_count from public.christmas_reservation_admin_history_2026('00000000-0000-4000-8000-000000000100') where action = 'edited' and reason = 'Customer request';
  if history_count <> 1 then raise exception 'audit missing or duplicated'; end if;
end $$;
rollback;
