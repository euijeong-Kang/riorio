import { useState } from 'react';
import { formatPhoneNumber } from '../../utils/phoneFormatter';
import { supabase } from '../../lib/supabase';
import type { ChristmasReservation } from '../../reservation/christmas-admin-api.mjs';

type HistoryEntry = { action: string; actor_id: string; created_at: string; before_values: Record<string, unknown> | null; after_values: Record<string, unknown> | null; reason: string | null };
const fieldLabels: Record<string, string> = { date: '날짜', time: '시각', guests: '인원', pairing_guests: '페어링', name: '예약자', phone: '전화번호' };

export function ChristmasReservationEdit({ row, onSaved }: { row: ChristmasReservation; onSaved: () => Promise<void> }) {
  const [editing, setEditing] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[] | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [date, setDate] = useState(row.reservation_date);
  const [time, setTime] = useState(row.reservation_time.slice(0, 5));
  const [guests, setGuests] = useState(row.guests);
  const [pairing, setPairing] = useState(row.pairing_guests);
  const [name, setName] = useState(row.name);
  const [phone, setPhone] = useState(formatPhoneNumber(row.phone));
  const [reason, setReason] = useState('');

  async function showHistory() {
    if (!supabase) return;
    setBusy(true); setMessage('');
    const { data, error } = await supabase.rpc('christmas_reservation_admin_history_2026', { p_id: row.id });
    if (error) setMessage('변경 이력을 불러오지 못했습니다.');
    else setHistory(data ?? []);
    setBusy(false);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!supabase || !window.confirm('예약 내용을 변경하고 이력을 기록할까요? 인원 변경에 따른 입금액은 별도로 확인해 주세요.')) return;
    setBusy(true); setMessage('');
    const { data, error } = await supabase.rpc('christmas_reservation_admin_edit_2026', {
      p_id: row.id, p_expected: { date: row.reservation_date, time: row.reservation_time.slice(0, 5), guests: row.guests, pairing_guests: row.pairing_guests, name: row.name, phone: row.phone },
      p_date: date, p_time: time, p_guests: guests, p_pairing_guests: pairing, p_name: name, p_phone: phone.replace(/[^0-9]/g, ''), p_reason: reason,
    });
    const messages: Record<string, string> = { conflict: '다른 관리자가 변경했습니다. 새로고침 후 다시 확인해 주세요.', sold_out: '선택한 회차에 수용 가능한 자리가 없습니다.', duplicate_phone: '같은 회차에 동일한 연락처의 예약이 있습니다.', invalid: '입력 내용과 변경 사유를 확인해 주세요.', cancelled: '취소된 예약은 수정할 수 없습니다.', unchanged: '변경된 내용이 없습니다.', not_found: '예약을 찾을 수 없습니다.' };
    if (error || data !== 'updated') setMessage(messages[data as string] || '예약을 수정하지 못했습니다.');
    else { setEditing(false); setHistory(null); setMessage('예약을 수정하고 변경 이력을 기록했습니다. 입금액을 확인해 주세요.'); await onSaved(); }
    setBusy(false);
  }

  return <div className="mt-3 text-sm">
    <div className="flex flex-wrap gap-2">{row.status !== 'cancelled' && <button type="button" className="min-h-10 rounded-lg bg-[#642f36] px-4 font-semibold text-white hover:bg-[#4d2229] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#642f36] disabled:opacity-40" disabled={busy} aria-expanded={editing} onClick={() => setEditing(!editing)}>{editing ? '수정 닫기' : '예약 수정'}</button>}
    <button type="button" className="min-h-10 rounded-lg border border-gray-300 bg-white px-4 font-semibold text-gray-800 hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-700 disabled:opacity-40" disabled={busy} aria-expanded={history !== null} onClick={() => history === null ? void showHistory() : setHistory(null)}>{history === null ? '변경 이력' : '이력 닫기'}</button></div>
    {editing && <form onSubmit={save} className="mt-3 grid gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:grid-cols-2">
      <label>날짜<select className="block w-full border p-2" value={date} onChange={event => setDate(event.target.value)}><option value="2026-12-24">12월 24일</option><option value="2026-12-25">12월 25일</option></select></label>
      <label>시각<select className="block w-full border p-2" value={time} onChange={event => setTime(event.target.value)}>{['11:00', '13:00', '17:00', '19:00'].map(value => <option key={value}>{value}</option>)}</select></label>
      <label>인원<select className="block w-full border p-2" value={guests} onChange={event => setGuests(Number(event.target.value))}>{[2, 3, 4].map(value => <option key={value} value={value}>{value}명</option>)}</select></label>
      <label>페어링 인원<input className="block w-full border p-2" type="number" min="0" max={guests} required value={pairing} onChange={event => setPairing(Number(event.target.value))} /></label>
      <label>예약자 이름<input className="block w-full border p-2" maxLength={80} required value={name} onChange={event => setName(event.target.value)} /></label>
      <label>전화번호<input className="block w-full border p-2" type="tel" required value={phone} onChange={event => setPhone(event.target.value)} onBlur={event => setPhone(formatPhoneNumber(event.target.value))} /></label>
      <label className="sm:col-span-2">변경 사유<input className="block w-full border p-2" maxLength={300} required value={reason} onChange={event => setReason(event.target.value)} /></label>
      <p className="sm:col-span-2">인원 변경 시 예약금 차액 및 고객 안내는 별도로 확인해 주세요.</p>
      <button className="min-h-11 rounded-lg bg-[#642f36] px-4 font-semibold text-white hover:bg-[#4d2229] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#642f36] disabled:opacity-40" disabled={busy}>변경 저장</button>
    </form>}
    {message && <p role="status" className="mt-2 text-gray-800">{message}</p>}
    {history !== null && <div className="mt-3 space-y-3 rounded-xl border border-gray-200 bg-gray-50 p-4">{history.length === 0 ? '기록된 이력이 없습니다.' : history.map((entry, index) => <div key={`${entry.created_at}-${index}`} className="border-b border-gray-200 pb-3 last:border-0 last:pb-0"><p className="font-semibold text-gray-900">{entry.action === 'edited' ? '예약 수정' : entry.action === 'confirmed' ? '예약 확정' : '예약 취소'} <span className="font-normal text-gray-600">· {new Date(entry.created_at).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })}</span></p><p className="mt-1 break-all text-xs text-gray-600">관리자 ID: {entry.actor_id}</p>{entry.reason && <p className="mt-2">사유: {entry.reason}</p>}{entry.before_values && entry.after_values && Object.keys(fieldLabels).filter(field => entry.before_values?.[field] !== entry.after_values?.[field]).map(field => <p key={field} className="mt-1 break-words"><span className="font-semibold">{fieldLabels[field]}</span> {field === 'phone' ? formatPhoneNumber(String(entry.before_values?.[field] ?? '')) : String(entry.before_values?.[field] ?? '—')} → {field === 'phone' ? formatPhoneNumber(String(entry.after_values?.[field] ?? '')) : String(entry.after_values?.[field] ?? '—')}</p>)}</div>)}</div>}
  </div>;
}
