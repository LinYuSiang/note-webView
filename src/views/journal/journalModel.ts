export const JOURNAL_STORAGE_KEY = 'dashboard-daily-journal';

export const WEEKDAY_ZH = ['日', '一', '二', '三', '四', '五', '六'] as const;

export type JournalLine = { id: string; text: string };

export type JournalDayBlock = {
  id: string;
  date: string;
  lines: JournalLine[];
};

export function journalNewId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

const ISO_SEGMENT = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * URL 傳入的日期字串：必須為 YYYY-MM-DD 且為有效曆法日期。
 */
export function parseValidIsoDateParam(raw: string | undefined): string | null {
  if (!raw || !raw.trim()) return null;
  const decoded = decodeURIComponent(raw.trim());
  const m = ISO_SEGMENT.exec(decoded);
  if (!m) return null;
  const y = +m[1];
  const mo = +m[2];
  const d = +m[3];
  const dt = new Date(y, mo - 1, d);
  if (
    dt.getFullYear() !== y ||
    dt.getMonth() !== mo - 1 ||
    dt.getDate() !== d
  ) {
    return null;
  }
  return `${y}-${pad2(mo)}-${pad2(d)}`;
}

export function formatJournalDayHeading(iso: string): string {
  const mm = ISO_SEGMENT.exec(iso);
  if (!mm) return iso;
  const y = +mm[1];
  const mo = +mm[2];
  const d = +mm[3];
  const dt = new Date(y, mo - 1, d);
  const w = WEEKDAY_ZH[dt.getDay()];
  return `${y} 年 ${mo} 月 ${d} 日（週${w}）`;
}

export function journalYmLabel(year: number, month: number): string {
  return `${year} 年 ${month} 月`;
}

/** 尚有儲存的 block 且有任一行非空白 */
export function dayHasNonemptyContent(
  block: JournalDayBlock | undefined
): boolean {
  if (!block) return false;
  return block.lines.some((ln) => ln.text.trim().length > 0);
}

export function virtualJournalDay(iso: string): JournalDayBlock {
  return {
    id: `virtual:${iso}`,
    date: iso,
    lines: [{ id: `vline:${iso}:0`, text: '' }],
  };
}

export function journalTodayIso(): string {
  const t = new Date();
  return `${t.getFullYear()}-${pad2(t.getMonth() + 1)}-${pad2(t.getDate())}`;
}
