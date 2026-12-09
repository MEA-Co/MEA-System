/**
 * `<input type="datetime-local">` 값(YYYY-MM-DDTHH:mm)을 한국 시간으로 해석한다.
 * 한국은 서머타임이 없어 항상 +09:00이다. 브라우저 기본 시간대에 의존하지 않는다.
 */
const KST_PARTS = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const LOCAL_INPUT = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

export const KST_INPUT_MIN = '2000-01-01T09:00';

/** 저장된 시점(offset 포함 ISO)을 KST 입력값으로 변환한다. 표시 전용이며 저장에 재사용하지 않는다. */
export function toKstInputValue(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '';
  const parts = Object.fromEntries(
    KST_PARTS.formatToParts(date).map((part) => [part.type, part.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

/** KST 입력값을 명시적 +09:00 offset ISO 문자열로 변환한다. 잘못된 값은 null. */
export function fromKstInputValue(value: string): string | null {
  const match = LOCAL_INPUT.exec(value);
  if (!match) return null;
  const [, y, m, d, hh, mm] = match.map(Number);
  // 존재하지 않는 날짜(예: 2월 30일)를 거른다.
  const check = new Date(Date.UTC(y, m - 1, d, hh, mm));
  if (
    check.getUTCFullYear() !== y ||
    check.getUTCMonth() !== m - 1 ||
    check.getUTCDate() !== d ||
    check.getUTCHours() !== hh ||
    check.getUTCMinutes() !== mm
  )
    return null;
  return `${value}:00+09:00`;
}
