import { useMemo, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { cn } from '../../lib/cn';
import {
  btnGhostDanger,
  btnPrimary,
  btnSecondary,
  btnTiny,
  panelDesc,
  panelSection,
  panelTitle,
  textareaBase,
} from '../../styles/dashboard-classes';
import { Card } from '../../tools/card/Card';
import { ConfirmDialog } from '../../tools/confirm-dialog/ConfirmDialog';
import { useLocalStorage } from '../../tools/useLocalStorage';
import {
  JOURNAL_STORAGE_KEY,
  dayHasNonemptyContent,
  formatJournalDayHeading,
  journalNewId,
  journalTodayIso,
  parseValidIsoDateParam,
  type JournalDayBlock,
  virtualJournalDay,
} from './journalModel';

const journalDayTextarea = cn(
  textareaBase,
  'min-h-[3.25rem] flex-1 text-sm leading-normal'
);

const routeShell =
  'min-h-screen bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,#1e3a5f_0%,#0f1419_55%)] text-dash-text';

const routeHeader = 'px-[clamp(1rem,4vw,2rem)] pb-4 pt-6';

const routeBrandSub =
  'mt-0.5 text-sm text-dash-muted [&_a]:text-inherit [&_a]:underline [&_a]:underline-offset-2 [&_a]:opacity-90 hover:[&_a]:opacity-100';

function JournalRouteHeader({
  title,
  sub,
}: {
  title: string;
  sub: ReactNode;
}) {
  return (
    <header className={routeHeader}>
      <div className="mx-auto flex max-w-[960px] items-center gap-4">
        <span
          className="h-11 w-11 shrink-0 rounded-[14px] bg-gradient-to-br from-sky-400 to-indigo-400 shadow-card"
          aria-hidden
        />
        <div>
          <h1 className="m-0 text-2xl font-bold tracking-tight">{title}</h1>
          <div className={routeBrandSub}>{sub}</div>
        </div>
      </div>
    </header>
  );
}

export function DailyJournalDayPage() {
  const { isoDate } = useParams<{ isoDate: string }>();
  const navigate = useNavigate();
  const normalized = parseValidIsoDateParam(isoDate);

  const [blocks, setBlocks] = useLocalStorage<JournalDayBlock[]>(
    JOURNAL_STORAGE_KEY,
    []
  );

  const [detailMode, setDetailMode] = useState<'read' | 'edit'>(() =>
    normalized === null
      ? 'edit'
      : dayHasNonemptyContent(blocks.find((b) => b.date === normalized))
        ? 'read'
        : 'edit'
  );
  const [pendingClearDate, setPendingClearDate] = useState<string | null>(null);

  const blocksByIso = useMemo(
    () => new Map(blocks.map((b) => [b.date, b])),
    [blocks]
  );

  function goBackToCalendar() {
    navigate('/?tab=journal');
  }

  function writeLine(iso: string, lineId: string, text: string) {
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.date === iso);
      if (idx === -1) {
        return [
          ...prev,
          { id: journalNewId(), date: iso, lines: [{ id: journalNewId(), text }] },
        ].sort((a, b) => a.date.localeCompare(b.date));
      }
      const b = prev[idx];
      const hit = b.lines.some((ln) => ln.id === lineId);
      const nextLines = hit
        ? b.lines.map((ln) => (ln.id === lineId ? { ...ln, text } : ln))
        : b.lines.length > 0
          ? [{ ...b.lines[0], text }, ...b.lines.slice(1)]
          : [{ id: journalNewId(), text }];
      return prev.map((bl, i) =>
        i === idx ? { ...bl, lines: nextLines } : bl
      );
    });
  }

  function addLine(iso: string) {
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.date === iso);
      if (idx === -1) {
        return [
          ...prev,
          {
            id: journalNewId(),
            date: iso,
            lines: [{ id: journalNewId(), text: '' }, { id: journalNewId(), text: '' }],
          },
        ].sort((a, b) => a.date.localeCompare(b.date));
      }
      return prev.map((bl) =>
        bl.date !== iso
          ? bl
          : { ...bl, lines: [...bl.lines, { id: journalNewId(), text: '' }] }
      );
    });
  }

  function removeLine(iso: string, lineId: string) {
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.date === iso);
      if (idx === -1) return prev;
      return prev.map((b) => {
        if (b.date !== iso) return b;
        const nextLines = b.lines.filter((ln) => ln.id !== lineId);
        return {
          ...b,
          lines:
            nextLines.length > 0 ? nextLines : [{ id: journalNewId(), text: '' }],
        };
      });
    });
  }

  function clearPersistedDay(iso: string) {
    setBlocks((prev) => prev.filter((b) => b.date !== iso));
    setPendingClearDate(null);
  }

  if (normalized === null) {
    return (
      <div className={routeShell}>
        <JournalRouteHeader
          title="每日小記"
          sub="日期無效或格式錯誤"
        />
        <main className="mx-auto max-w-[960px] px-[clamp(1rem,4vw,2rem)] pb-10">
          <section className={cn(panelSection)}>
            <p className={panelDesc}>
              請使用{' '}
              <code className="rounded border border-dash bg-black/50 px-1.5 py-0.5 text-[0.82em] font-mono">
                YYYY-MM-DD
              </code>{' '}
              格式的網址，例如{' '}
              <Link to={`/journal/${journalTodayIso()}`}>
                /journal/{journalTodayIso()}
              </Link>
              。
            </p>
            <button
              type="button"
              className={btnSecondary}
              onClick={goBackToCalendar}
            >
              ← 返回月曆
            </button>
          </section>
        </main>
      </div>
    );
  }

  const dayDisplay = blocksByIso.get(normalized) ?? virtualJournalDay(normalized);

  const storedBlock = blocksByIso.get(normalized);
  const canClear = Boolean(storedBlock);

  return (
    <div className={routeShell}>
      <JournalRouteHeader
        title="我的工作台"
        sub={
          <>
            <Link to="/">回主畫面</Link>
            {' · '}
            <Link to="/?tab=journal">每日小記月曆</Link>
          </>
        }
      />

      <main className="mx-auto max-w-[960px] px-[clamp(1rem,4vw,2rem)] pb-10">
        <section
          className={panelSection}
          aria-labelledby="journal-detail-title"
        >
          <div
            className="journal-detail-top--stack-sm mb-2 flex flex-wrap items-center justify-between gap-3"
          >
            <button
              type="button"
              className={cn(btnSecondary, 'shrink-0')}
              onClick={goBackToCalendar}
            >
              ← 返回月曆
            </button>
            <div
              className="journal-mode-btns inline-flex shrink-0 gap-1.5"
              role="group"
              aria-label="閱讀或編輯"
            >
              <button
                type="button"
                className={cn(
                  btnTiny,
                  detailMode === 'read' ? btnPrimary : btnSecondary
                )}
                onClick={() => setDetailMode('read')}
              >
                閱讀
              </button>
              <button
                type="button"
                className={cn(
                  btnTiny,
                  detailMode === 'edit' ? btnPrimary : btnSecondary
                )}
                onClick={() => setDetailMode('edit')}
              >
                編輯
              </button>
            </div>
          </div>

          <h2
            id="journal-detail-title"
            className={cn(panelTitle, 'mb-4 mt-1')}
          >
            {formatJournalDayHeading(normalized)}
          </h2>

          <Card className="border-amber-400/15">
            {detailMode === 'read' ? (
              <div className="min-h-16">
                {dayDisplay.lines.every((ln) => !ln.text.trim()) ? (
                  <p className="m-0 text-sm leading-snug text-dash-muted">
                    這天還沒有紀錄。可切換到「編輯」開始寫。
                  </p>
                ) : (
                  <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                    {dayDisplay.lines
                      .filter((ln) => ln.text.trim().length > 0)
                      .map((ln) => (
                        <li
                          key={ln.id}
                          className="m-0 rounded-dash-sm border border-dash bg-black/45 px-2.5 py-2 text-sm leading-snug text-dash-text whitespace-pre-wrap break-words"
                        >
                          {ln.text}
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            ) : (
              <>
                <ul className="m-0 flex list-none flex-col gap-2 p-0">
                  {dayDisplay.lines.map((ln) => (
                    <li key={ln.id} className="flex items-start gap-2">
                      <textarea
                        className={journalDayTextarea}
                        rows={2}
                        placeholder="（可留白）"
                        value={ln.text}
                        onChange={(e) =>
                          writeLine(normalized, ln.id, e.target.value)
                        }
                      />
                      <button
                        type="button"
                        className={cn(
                          btnTiny,
                          btnGhostDanger,
                          'mt-1 shrink-0 disabled:opacity-40'
                        )}
                        disabled={dayDisplay.lines.length <= 1}
                        onClick={() => removeLine(normalized, ln.id)}
                        aria-label="移除此列"
                      >
                        刪列
                      </button>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className={cn(btnSecondary, 'mt-3')}
                  onClick={() => addLine(normalized)}
                >
                  ＋ 新增一列
                </button>
              </>
            )}

            {canClear && (
              <button
                type="button"
                className={cn(btnGhostDanger, 'mt-5 w-fit')}
                onClick={() => setPendingClearDate(normalized)}
              >
                清空此日紀錄
              </button>
            )}
          </Card>

          <ConfirmDialog
            open={pendingClearDate !== null}
            title="確認清空？"
            confirmLabel="清空"
            message={
              pendingClearDate
                ? `將清空「${formatJournalDayHeading(pendingClearDate)}」所有已儲存內容。`
                : ''
            }
            onConfirm={() => {
              if (pendingClearDate) clearPersistedDay(pendingClearDate);
            }}
            onCancel={() => setPendingClearDate(null)}
          />
        </section>
      </main>
    </div>
  );
}
