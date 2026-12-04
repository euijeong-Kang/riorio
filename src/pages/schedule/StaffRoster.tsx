import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type Staff = { employee_id: string; original_name: string; active: boolean };

export default function StaffRoster() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('직원 목록을 불러오는 중…');

  useEffect(() => {
    if (!supabase) return;
    void supabase.from('schedule_employee_profiles')
      .select('employee_id,original_name,active').order('original_name')
      .then(({ data, error }) => {
        setStaff(data ?? []);
        setMessage(error ? '직원 목록을 불러오지 못했어요.' : data?.length ? '' : '등록된 직원이 없어요.');
      });
  }, []);

  async function toggle(employee: Staff) {
    if (!supabase || saving) return;
    setSaving(true);
    setMessage('');
    try {
      const { data, error } = await supabase.from('schedule_employee_profiles')
        .update({ active: !employee.active }).eq('employee_id', employee.employee_id)
        .select('employee_id,original_name,active').single();
      if (error || !data) throw error;
      setStaff(current => current.map(row => row.employee_id === data.employee_id ? data : row));
      setMessage(`${data.original_name} · ${data.active ? '활성' : '비활성'}으로 전환했어요.`);
    } catch {
      setMessage('상태 변경에 실패했어요. 새로고침한 뒤 다시 시도해 주세요.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mt-6 rounded-[24px] bg-white p-5" aria-labelledby="staff-roster">
      <h2 id="staff-roster" className="text-xl font-bold">직원 상태 관리</h2>
      <ul className="mt-3 divide-y">
        {staff.map(employee => (
          <li key={employee.employee_id} className="flex flex-wrap items-center justify-between gap-3 py-2">
            <span>{employee.original_name} · {employee.active ? '활성' : '비활성'}</span>
            <button type="button" disabled={saving} onClick={() => void toggle(employee)}
              aria-label={`${employee.original_name} ${employee.active ? '비활성화' : '활성화'}`}
              className="min-h-11 rounded-xl border px-4 font-bold disabled:opacity-50">
              {employee.active ? '비활성화' : '활성화'}
            </button>
          </li>
        ))}
      </ul>
      <p role="status">{message}</p>
    </section>
  );
}
