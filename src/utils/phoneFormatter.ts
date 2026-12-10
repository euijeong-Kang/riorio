/**
 * 전화번호를 하이픈이 포함된 형식으로 포맷팅
 * @param phone - 포맷팅할 전화번호 (하이픈 포함/미포함 모두 가능)
 * @returns 포맷팅된 전화번호 (예: 010-1234-5678)
 */
export function formatPhoneNumber(phone: string | null | undefined): string {
  if (!phone) return '';
  
  // 숫자만 추출
  const numbers = phone.replace(/[^\d]/g, '');
  
  if (numbers.length > 11) return phone;
  const areaLength = numbers.startsWith('02') ? 2 : 3;
  if (numbers.length <= areaLength) return numbers;
  if (numbers.length <= areaLength + 4) return `${numbers.slice(0, areaLength)}-${numbers.slice(areaLength)}`;
  const lastStart = numbers.length > areaLength + 7 ? numbers.length - 4 : areaLength + 3;
  return `${numbers.slice(0, areaLength)}-${numbers.slice(areaLength, lastStart)}-${numbers.slice(lastStart)}`;
}

