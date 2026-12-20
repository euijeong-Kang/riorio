\set ON_ERROR_STOP on
begin;
update public.christmas_reservation_settings_2026 set booking_enabled = true where id = true;
set local role service_role;
do $$ begin
  if public.christmas_reservation_create_2026('00000000-0000-4000-8000-000000000041','2026-12-24','11:00',2::smallint,0::smallint,'Fixture','01000000000') <> 'closed' then raise exception 'December 24 booking not closed'; end if;
  if public.christmas_waitlist_create_2026('00000000-0000-4000-8000-000000000042','2026-12-24','11:00',2::smallint,'Fixture','01000000000')->>'status' <> 'closed' then raise exception 'December 24 waitlist not closed'; end if;
  if public.christmas_reservation_availability_2026('2026-12-24',2::smallint) is not null then raise exception 'December 24 availability not closed'; end if;
  if public.christmas_reservation_create_2026('00000000-0000-4000-8000-000000000043','2026-12-25','11:00',2::smallint,0::smallint,'Fixture','01000000000') <> 'created' then raise exception 'December 25 booking rejected'; end if;
end $$;
rollback;
