import { useMemo, useState } from 'react';
import { cn } from '../../lib/cn';
import {
  btnGhost,
  btnGhostDanger,
  btnPrimary,
  fieldLabel,
  panelDesc,
  panelSection,
  panelTitle,
  srOnly,
  textareaBase,
} from '../../styles/dashboard-classes';
import { Card } from '../../tools/card/Card';
import { ConfirmDialog } from '../../tools/confirm-dialog/ConfirmDialog';
import { useLocalStorage } from '../../tools/useLocalStorage';

export type TodoItem = { id: string; text: string; done: boolean };

const STORAGE_KEY = 'dashboard-todos';

function newId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/** 第一行為標題，其餘行為內文 */
function splitTodoText(text: string): { title: string; body: string } {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const rawTitle = (lines[0] ?? '').trim();
  const title = rawTitle || '(無標題)';
  const body = lines.slice(1).join('\n').replace(/\s+$/, '');
  return { title, body };
}

function ellipsize(s: string, max = 48): string {
  const t = s.trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max)}…`;
}

export function TodoPanel() {
  const [items, setItems] = useLocalStorage<TodoItem[]>(STORAGE_KEY, []);
  const [draft, setDraft] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  const draftSplit = useMemo(() => splitTodoText(draft), [draft]);
  const draftHasBody = draftSplit.body.length > 0;
  const editSplit = useMemo(() => splitTodoText(editDraft), [editDraft]);
  const editHasBody = editSplit.body.length > 0;

  const pendingTodo = useMemo(
    () => items.find((t) => t.id === pendingDeleteId),
    [items, pendingDeleteId]
  );
  const pendingTodoTitle =
    pendingTodo != null ? splitTodoText(pendingTodo.text).title : '';

  function add() {
    const text = draft.replace(/\s+$/, '').trim();
    if (!text) return;
    setItems((prev) => [...prev, { id: newId(), text, done: false }]);
    setDraft('');
  }

  function toggleDone(id: string) {
    setItems((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  }

  function remove(id: string) {
    setItems((prev) => prev.filter((t) => t.id !== id));
    setExpanded((e) => {
      const next = { ...e };
      delete next[id];
      return next;
    });
    if (editingId === id) {
      setEditingId(null);
      setEditDraft('');
    }
  }

  function beginEdit(t: TodoItem) {
    setEditingId(t.id);
    setEditDraft(t.text);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditDraft('');
  }

  function saveEdit() {
    if (!editingId) return;
    const text = editDraft.replace(/\s+$/, '').trim();
    if (!text) return;
    setItems((prev) =>
      prev.map((t) => (t.id === editingId ? { ...t, text } : t))
    );
    cancelEdit();
  }

  function toggleExpand(id: string) {
    setExpanded((e) => ({ ...e, [id]: !e[id] }));
  }

  const todoDraftArea = cn(textareaBase, 'min-h-[4.5rem]');

  return (
    <section className={panelSection} aria-labelledby="todo-heading">
      <h2 id="todo-heading" className={panelTitle}>
        代辦事項
      </h2>
      <p className={panelDesc}>
        第一行會當作標題；換行後為詳細內容。列表可收合只顯示標題，展開後顯示完整內容（左側線條樣式）。資料存在本機瀏覽器。
      </p>

      <Card className="mb-4">
        <label className={cn(fieldLabel, 'w-full')}>
          新增待辦（第一行為標題）
          <textarea
            className={todoDraftArea}
            placeholder="標題打在第一行&#10;第二行起為內容…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                add();
              }
            }}
            rows={draftHasBody ? 5 : 2}
            aria-label="待辦：第一行標題，其餘為內容"
          />
        </label>
        <button type="button" className={cn(btnPrimary, 'mt-3')} onClick={add}>
          新增
        </button>
        <p className="mt-2.5 text-[0.78rem] text-dash-muted">
          小提示：按 Ctrl+Enter（Mac：⌘+Enter）快速新增。
        </p>
      </Card>

      <ul className="list-none overflow-hidden rounded-dash border border-dash bg-dash-surface p-0">
        {items.length === 0 && (
          <li className="p-5 text-sm text-dash-muted">
            尚無待辦，從上方新增一筆開始。
          </li>
        )}
        {items.map((t) => {
          const { title, body } = splitTodoText(t.text);
          const hasBody = body.length > 0;
          const isOpen = expanded[t.id] === true;
          const isEditing = editingId === t.id;
          return (
            <li
              key={t.id}
              className={cn(
                'border-b border-dash last:border-b-0',
                isOpen && !isEditing && 'bg-sky-400/5',
                isEditing && 'bg-sky-400/[0.06]'
              )}
            >
              <div
                className={cn(
                  'flex items-center justify-between gap-3 px-4 py-3.5',
                  (isOpen || isEditing) && 'items-start'
                )}
              >
                <label className="flex shrink-0 cursor-pointer leading-none">
                  <input
                    type="checkbox"
                    checked={t.done}
                    onChange={() => toggleDone(t.id)}
                    disabled={isEditing}
                    className="cursor-pointer accent-sky-400 disabled:cursor-not-allowed disabled:opacity-55"
                    aria-label={`標記完成：${title}`}
                  />
                </label>

                <div className="min-w-0 flex-1">
                  {isEditing ? (
                    <>
                      <label className={cn(fieldLabel, 'mb-1.5 w-full')}>
                        編輯（第一行為標題）
                        <textarea
                          className={cn(todoDraftArea, 'mt-1.5')}
                          value={editDraft}
                          onChange={(e) => setEditDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                              e.preventDefault();
                              saveEdit();
                            }
                          }}
                          rows={editHasBody ? 5 : 2}
                          aria-label={`編輯待辦：${title}`}
                        />
                      </label>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <button
                          type="button"
                          className={btnPrimary}
                          onClick={saveEdit}
                        >
                          儲存
                        </button>
                        <button
                          type="button"
                          className={btnGhost}
                          onClick={cancelEdit}
                        >
                          取消
                        </button>
                      </div>
                      <p className="mb-0 mt-2 text-[0.78rem] text-dash-muted">
                        Ctrl+Enter（Mac：⌘+Enter）儲存。
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-1.5">
                        {hasBody ? (
                          <button
                            type="button"
                            className={cn(
                              '-ml-1 inline-flex min-h-[1.55rem] shrink-0 items-center justify-center rounded border-none bg-transparent p-0 px-1 text-[0.7rem] text-dash-muted hover:bg-sky-400/15 hover:text-dash-accent'
                            )}
                            aria-expanded={isOpen}
                            aria-controls={`todo-body-${t.id}`}
                            id={`todo-head-${t.id}`}
                            onClick={() => toggleExpand(t.id)}
                          >
                            <span aria-hidden>{isOpen ? '▼' : '▶'}</span>
                            <span className={srOnly}>
                              {isOpen ? '收合' : '展開'}
                            </span>
                          </button>
                        ) : (
                          <span className="inline-block w-[1.1rem] shrink-0" aria-hidden />
                        )}
                        <span
                          className={cn(
                            'break-words text-[0.95rem] font-semibold leading-snug',
                            t.done && 'text-dash-muted line-through'
                          )}
                        >
                          {title}
                        </span>
                      </div>
                      {hasBody && isOpen && (
                        <div
                          className={cn(
                            'mt-2 border-l-[3px] border-dash-accent pl-4',
                            t.done &&
                              '[&_.todo-body-muted]:opacity-55 [&_.todo-body-muted]:line-through'
                          )}
                          id={`todo-body-${t.id}`}
                          role="region"
                          aria-labelledby={`todo-head-${t.id}`}
                        >
                          <span className="todo-body-muted mb-1.5 block text-[0.65rem] font-bold uppercase tracking-wide text-sky-200/90">
                            詳細內容
                          </span>
                          <div
                            className={cn(
                              'todo-body-muted mt-px whitespace-pre-wrap break-words rounded-br-dash-sm rounded-tr-dash-sm border border-sky-400/15 bg-black/55 px-3 py-2.5 text-sm leading-snug text-dash-text shadow-md',
                              t.done && 'text-dash-muted line-through'
                            )}
                          >
                            {body}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div
                  className={cn(
                    'flex shrink-0 flex-col gap-1.5 self-center',
                    (isOpen || isEditing) && 'mt-0.5 self-start'
                  )}
                >
                  {!isEditing && (
                    <>
                      <button
                        type="button"
                        className={cn(btnGhost, 'py-2')}
                        onClick={() => beginEdit(t)}
                      >
                        編輯
                      </button>
                      <button
                        type="button"
                        className={cn(btnGhostDanger, 'py-2')}
                        onClick={() => setPendingDeleteId(t.id)}
                      >
                        刪除
                      </button>
                    </>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <ConfirmDialog
        open={pendingDeleteId !== null}
        message={
          pendingTodo
            ? `將刪除「${ellipsize(pendingTodoTitle)}」，無法復原。`
            : ''
        }
        onConfirm={() => {
          if (pendingDeleteId) remove(pendingDeleteId);
          setPendingDeleteId(null);
        }}
        onCancel={() => setPendingDeleteId(null)}
      />
    </section>
  );
}
