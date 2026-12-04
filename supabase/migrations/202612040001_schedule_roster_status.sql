create policy "schedule admins read roster"
on public.schedule_employee_profiles for select to authenticated
using ((select public.is_schedule_admin(auth.uid())));

create policy "schedule admins update roster"
on public.schedule_employee_profiles for update to authenticated
using ((select public.is_schedule_admin(auth.uid())))
with check ((select public.is_schedule_admin(auth.uid())));

-- Existing employee update policy requires the old row to be active.
create policy "only schedule admins may set inactive status"
on public.schedule_employee_profiles as restrictive for update to authenticated
with check (active or (select public.is_schedule_admin(auth.uid())));

grant update (active) on public.schedule_employee_profiles to authenticated;

create or replace function public.verify_schedule_employee_invite(p_employee_id text, p_original_name text, p_code text)
returns uuid language sql security definer set search_path = '' as $$
  select i.id
  from public.schedule_employee_invites i
  join public.schedule_employee_profiles p using (employee_id)
  where i.employee_id = p_employee_id and i.original_name = p_original_name
    and p.original_name = p_original_name and p.active and p.user_id is null
    and i.used_at is null and i.expires_at > now()
    and extensions.crypt(p_code, i.code_hash) = i.code_hash
  limit 1;
$$;
revoke all on function public.verify_schedule_employee_invite(text, text, text) from public, anon, authenticated;
grant execute on function public.verify_schedule_employee_invite(text, text, text) to service_role;
