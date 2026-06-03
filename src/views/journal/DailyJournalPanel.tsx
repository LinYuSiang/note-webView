import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../../lib/cn';
import {
  btnSecondary,
  panelDesc,
  panelSection,
  panelTitle,
} from '../../styles/dashboard-classes';
import { Card } from '../../tools/card/Card';
import { useLocalStorage } from '../../tools/useLocalStorage';
import {
  JOURNAL_STORAGE_KEY,
  dayHasNonemptyContent,
  journalTodayIso,
  journalYmLabel,
  type JournalDayBlock,
  WEEKDAY_ZH,
} from './journalModel';

type CalCell =
  | { kind: 'pad' }
  | { kind: 'day'; iso: string; dayNum: number };

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function daysInCalendarMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

/** 標準月曆列：前有空白填充、後補满 7 的倍數列 */
function buildCalendarCells(year: number, month: number): CalCell[] {
  const firstDow = new Date(year, month - 1, 1).getDay();
  const n = daysInCalendarMonth(year, month);
  const ym = `${year}-${pad2(month)}`;
  const cells: CalCell[] = [];
  for (let i = 0; i < firstDow; i += 1) cells.push({ kind: 'pad' });
  for (let d = 1; d <= n; d += 1) {
    cells.push({
      kind: 'day',
      iso: `${ym}-${pad2(d)}`,
      dayNum: d,
    });
  }
  while (cells.length % 7 !== 0) cells.push({ kind: 'pad' });
  return cells;
}

const calBtnBase =
  'flex min-h-[2.85rem] flex-col items-center justify-start gap-0.5 rounded-dash-sm border border-dash bg-black/55 px-1 py-2 font-[inherit] text-dash-text transition-[border-color,box-shadow,background-color] hover:border-amber-400/45 hover:bg-white/8 focus:outline-none focus:ring-[3px] focus:ring-amber-400/35';

/** 僅月曆；點日期會導向 /journal/YYYY-MM-DD 紀錄頁 */
export function DailyJournalPanel() {
  const navigate = useNavigate();
  const now = new Date();
  const [{ y: viewYear, m: viewMonth }, setViewYm] = useState(() => ({
    y: now.getFullYear(),
    m: now.getMonth() + 1,
  }));

  const [blocks] = useLocalStorage<JournalDayBlock[]>(JOURNAL_STORAGE_KEY, []);

  const blocksByIso = useMemo(() => new Map(blocks.map((b) => [b.date, b])), [blocks]);

  const calendarCells = useMemo(
    () => buildCalendarCells(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const todayStr = journalTodayIso();

  function shiftMonth(delta: number) {
    setViewYm(({ y, m }) => {
      let nm = m + delta;
      let ny = y;
      while (nm < 1) {
        nm += 12;
        ny -= 1;
      }
      while (nm > 12) {
        nm -= 12;
        ny += 1;
      }
      return { y: ny, m: nm };
    });
  }

  function openDay(iso: string) {
    navigate(`/journal/${encodeURIComponent(iso)}`);
  }

  return (
    <section className={panelSection} aria-labelledby="journal-heading">
      <h2 id="journal-heading" className={panelTitle}>
        每日小記
      </h2>
      <p className={panelDesc}>
        以下為<strong>月曆</strong>；點選某一天會以<strong>新頁面</strong>（路由{' '}
        <code className="rounded border border-dash bg-black/50 px-1.5 py-0.5 text-[0.82em] font-mono leading-none">
          /journal/YYYY-MM-DD
        </code>
        ）開啟該日紀錄，可閱讀或編輯。有內容的日期會標示記號。
      </p>

      <Card className="border-amber-400/18 bg-[linear-gradient(165deg,rgba(254,243,199,0.08)_0%,#1a2332_38%)]">
        <div className="mb-5 flex items-center justify-between gap-4 border-b border-dash pb-4">
          <button
            type="button"
            className={cn(
              btnSecondary,
              'min-w-10 shrink-0 px-2.5 py-2 text-xl leading-none'
            )}
            onClick={() => shiftMonth(-1)}
            aria-label="上一個月"
          >
            ‹
          </button>
          <h3 className="m-0 flex-1 text-center text-lg font-bold tracking-wide">
            {journalYmLabel(viewYear, viewMonth)}
          </h3>
          <button
            type="button"
            className={cn(
              btnSecondary,
              'min-w-10 shrink-0 px-2.5 py-2 text-xl leading-none'
            )}
            onClick={() => shiftMonth(1)}
            aria-label="下一個月"
          >
            ›
          </button>
        </div>

        <div className="mb-1.5 grid grid-cols-7 gap-1" aria-hidden>
          {WEEKDAY_ZH.map((w) => (
            <div
              key={w}
              className="py-1 text-center text-[0.72rem] font-semibold tracking-wide text-dash-muted"
            >
              {w}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5" role="grid" aria-label="月曆">
          {calendarCells.map((cell, i) => {
            if (cell.kind === 'pad') {
              return (
                <div
                  key={`pad-${i}`}
                  className="pointer-events-none min-h-[2.85rem]"
                />
              );
            }
            const { iso, dayNum } = cell;
            const stored = blocksByIso.get(iso);
            const hasNote = dayHasNonemptyContent(stored);
            const isToday = iso === todayStr;
            return (
              <button
                key={iso}
                type="button"
                role="gridcell"
                className={cn(
                  calBtnBase,
                  isToday && 'border-sky-500/65 shadow-journal-today'
                )}
                onClick={() => openDay(iso)}
              >
                <span className="text-[0.88rem] font-bold leading-tight">
                  {dayNum}
                </span>
                {hasNote && (
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300/90"
                    aria-hidden
                  />
                )}
              </button>
            );
          })}
        </div>
      </Card>
    </section>
  );
}

export type { JournalDayBlock } from './journalModel';
