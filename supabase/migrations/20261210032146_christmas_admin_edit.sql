alter table public.christmas_reservation_audit_2026 drop constraint christmas_reservation_audit_2026_action_check;
alter table public.christmas_reservation_audit_2026 add constraint christmas_reservation_audit_2026_action_check check (action in ('confirmed', 'cancelled', 'edited'));
alter table public.christmas_reservation_audit_2026 add column before_values jsonb;
alter table public.christmas_reservation_audit_2026 add column after_values jsonb;
alter table public.christmas_reservation_audit_2026 add column reason text;

create function public.christmas_reservation_admin_edit_2026(
  p_id uuid, p_expected jsonb, p_date date, p_time time, p_guests smallint,
  p_pairing_guests smallint, p_name text, p_phone text, p_reason text
) returns text language plpgsql security definer set search_path = '' as $$
declare
  current_row public.christmas_reservations_2026%rowtype;
  before_data jsonb;
  after_data jsonb;
  selected_table smallint;
begin
  if auth.uid() is null or not public.is_schedule_admin(auth.uid()) then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_id is null or p_expected is null or p_date is null or p_date not in ('2026-12-24', '2026-12-25') or p_time is null or p_time not in ('11:00', '13:00', '17:00', '19:00') or p_guests is null or p_guests not between 2 and 4 or p_pairing_guests is null or p_pairing_guests not between 0 and p_guests or p_name is null or char_length(trim(p_name)) not between 1 and 80 or p_phone is null or p_phone !~ '^[0-9]{10,11}$' or p_reason is null or char_length(trim(p_reason)) not between 1 and 300 then return 'invalid'; end if;
  select * into current_row from public.christmas_reservations_2026 where id = p_id for update;
  if not found then return 'not_found'; end if;
  if current_row.status = 'cancelled' then return 'cancelled'; end if;
  before_data := jsonb_build_object('date', current_row.reservation_date, 'time', to_char(current_row.reservation_time, 'HH24:MI'), 'guests', current_row.guests, 'pairing_guests', current_row.pairing_guests, 'name', current_row.name, 'phone', current_row.phone);
  if before_data <> p_expected then return 'conflict'; end if;
  after_data := jsonb_build_object('date', p_date, 'time', to_char(p_time, 'HH24:MI'), 'guests', p_guests, 'pairing_guests', p_pairing_guests, 'name', trim(p_name), 'phone', p_phone);
  if before_data = after_data then return 'unchanged'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_date::text || ':' || p_time::text, 1));
  if exists (select 1 from public.christmas_reservations_2026 where id <> p_id and reservation_date = p_date and reservation_time = p_time and phone = p_phone and status <> 'cancelled') then return 'duplicate_phone'; end if;
  select candidate.number into selected_table from (values (1, 2), (2, 2), (3, 3), (4, 4), (5, 4)) as candidate(number, capacity)
  where candidate.capacity >= p_guests and not exists (select 1 from public.christmas_reservations_2026 r where r.id <> p_id and r.reservation_date = p_date and r.reservation_time = p_time and r.table_number = candidate.number and r.status <> 'cancelled')
  order by (candidate.number = current_row.table_number and p_date = current_row.reservation_date and p_time = current_row.reservation_time) desc, candidate.capacity, candidate.number limit 1;
  if selected_table is null then return 'sold_out'; end if;
  update public.christmas_reservations_2026 set reservation_date = p_date, reservation_time = p_time, guests = p_guests, pairing_guests = p_pairing_guests, name = trim(p_name), phone = p_phone, table_number = selected_table where id = p_id;
  insert into public.christmas_reservation_audit_2026(reservation_id, actor_id, action, before_values, after_values, reason) values (p_id, auth.uid(), 'edited', before_data, after_data, trim(p_reason));
  return 'updated';
end $$;
revoke all on function public.christmas_reservation_admin_edit_2026(uuid, jsonb, date, time, smallint, smallint, text, text, text) from public, anon;
grant execute on function public.christmas_reservation_admin_edit_2026(uuid, jsonb, date, time, smallint, smallint, text, text, text) to authenticated;

create function public.christmas_reservation_admin_history_2026(p_id uuid)
returns table(action text, actor_id uuid, created_at timestamptz, before_values jsonb, after_values jsonb, reason text)
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not public.is_schedule_admin(auth.uid()) then raise exception 'forbidden' using errcode = '42501'; end if;
  return query select a.action, a.actor_id, a.created_at, a.before_values, a.after_values, a.reason from public.christmas_reservation_audit_2026 a where a.reservation_id = p_id order by a.created_at desc, a.id desc;
end $$;
revoke all on function public.christmas_reservation_admin_history_2026(uuid) from public, anon;
grant execute on function public.christmas_reservation_admin_history_2026(uuid) to authenticated;
