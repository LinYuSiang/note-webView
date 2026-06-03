import { useCallback, useMemo, useState } from 'react';
import { cn } from '../../lib/cn';
import {
  btnGhostDanger,
  btnSecondary,
  fieldLabel,
  inputBase,
  panelDesc,
  panelSection,
  panelTitle,
  textareaBase,
} from '../../styles/dashboard-classes';
import { Card } from '../../tools/card/Card';
import { ConfirmDialog } from '../../tools/confirm-dialog/ConfirmDialog';
import { useLocalStorage } from '../../tools/useLocalStorage';

export type NoteTab = { id: string; title: string; content: string };

type NotepadState = { tabs: NoteTab[]; activeId: string };

const STORAGE_KEY = 'dashboard-notepad';

function newId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function createInitialNotepad(): NotepadState {
  const id = newId();
  return { tabs: [{ id, title: '筆記 1', content: '' }], activeId: id };
}

function normalizeState(raw: NotepadState): NotepadState {
  if (!raw.tabs?.length) {
    const id = newId();
    return { tabs: [{ id, title: '筆記 1', content: '' }], activeId: id };
  }
  const activeId = raw.tabs.some((t) => t.id === raw.activeId)
    ? raw.activeId
    : raw.tabs[0].id;
  return { ...raw, activeId };
}

function ellipsize(s: string, max = 48): string {
  const t = s.trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max)}…`;
}

export function NotepadPanel() {
  const [state, setState] = useLocalStorage<NotepadState>(
    STORAGE_KEY,
    createInitialNotepad()
  );
  const [pendingDeleteTabId, setPendingDeleteTabId] = useState<string | null>(
    null
  );

  const safe = useMemo(() => normalizeState(state), [state]);

  const activeTab = useMemo(
    () => safe.tabs.find((t) => t.id === safe.activeId) ?? safe.tabs[0],
    [safe.tabs, safe.activeId]
  );

  const setActive = (id: string) =>
    setState((s) => ({ ...normalizeState(s), activeId: id }));

  const addTab = () => {
    const id = newId();
    const n = safe.tabs.length + 1;
    const tab: NoteTab = { id, title: `筆記 ${n}`, content: '' };
    setState((s) => {
      const cur = normalizeState(s);
      return { tabs: [...cur.tabs, tab], activeId: id };
    });
  };

  const removeTab = (id: string) => {
    setState((s) => {
      const cur = normalizeState(s);
      const nextTabs = cur.tabs.filter((t) => t.id !== id);
      if (nextTabs.length === 0) {
        const nid = newId();
        return {
          tabs: [{ id: nid, title: '筆記 1', content: '' }],
          activeId: nid,
        };
      }
      const nextActive =
        cur.activeId === id ? nextTabs[nextTabs.length - 1].id : cur.activeId;
      return { tabs: nextTabs, activeId: nextActive };
    });
  };

  const updateTab = useCallback(
    (id: string, patch: Partial<Pick<NoteTab, 'title' | 'content'>>) => {
      setState((s) => {
        const cur = normalizeState(s);
        return {
          ...cur,
          tabs: cur.tabs.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        };
      });
    },
    [setState]
  );

  const pendingTab = useMemo(
    () => safe.tabs.find((t) => t.id === pendingDeleteTabId),
    [safe.tabs, pendingDeleteTabId]
  );

  return (
    <section className={panelSection} aria-labelledby="notepad-heading">
      <h2 id="notepad-heading" className={panelTitle}>
        隨手記／記事本
      </h2>
      <p className={panelDesc}>多分頁筆記，每個分頁獨立內容並自動儲存。</p>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div
          className="flex min-h-10 flex-1 flex-wrap gap-1.5"
          role="tablist"
          aria-label="筆記分頁"
        >
          {safe.tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={t.id === safe.activeId}
              className={cn(
                'max-w-[10rem] cursor-pointer truncate rounded-dash-sm border border-dash px-3 py-1.5 text-xs font-semibold text-dash-muted transition-colors hover:text-dash-text',
                t.id === safe.activeId &&
                  'border-sky-400/40 bg-sky-400/15 text-dash-text'
              )}
              onClick={() => setActive(t.id)}
            >
              {t.title || '（無標題）'}
            </button>
          ))}
        </div>
        <button type="button" className={btnSecondary} onClick={addTab}>
          ＋ 新分頁
        </button>
      </div>

      <Card className="mt-0">
        <div className="mb-4 flex flex-wrap items-end gap-4">
          <label className={cn(fieldLabel, 'min-w-[180px] flex-1')}>
            分頁標題
            <input
              type="text"
              className={cn(inputBase, 'normal-case')}
              value={activeTab.title}
              onChange={(e) => updateTab(activeTab.id, { title: e.target.value })}
            />
          </label>
          {safe.tabs.length > 1 && (
            <button
              type="button"
              className={cn(btnGhostDanger, 'mb-px')}
              onClick={() => setPendingDeleteTabId(activeTab.id)}
            >
              刪除此分頁
            </button>
          )}
        </div>
        <label className={cn(fieldLabel, 'w-full')}>
          內容
          <textarea
            className={textareaBase}
            placeholder="在此隨便打…"
            value={activeTab.content}
            onChange={(e) =>
              updateTab(activeTab.id, { content: e.target.value })
            }
            rows={14}
          />
        </label>
      </Card>

      <ConfirmDialog
        open={pendingDeleteTabId !== null}
        message={
          pendingTab
            ? `將刪除分頁「${ellipsize(pendingTab.title || '無標題')}」及內容，無法復原。`
            : ''
        }
        onConfirm={() => {
          if (pendingDeleteTabId) removeTab(pendingDeleteTabId);
          setPendingDeleteTabId(null);
        }}
        onCancel={() => setPendingDeleteTabId(null)}
      />
    </section>
  );
}
