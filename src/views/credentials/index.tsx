import { useMemo, useRef, useState } from 'react';
import { cn } from '../../lib/cn';
import { alertWarn, btnGhostDanger, btnSecondary, btnTiny, panelDesc, panelSection, panelTitle } from '../../styles/dashboard-classes';
import { Card } from '../../tools/card/Card';
import { ConfirmDialog } from '../../tools/confirm-dialog/ConfirmDialog';
import { readChromePasswordsCsvFile, type ImportedCredential } from '../../tools/parseChromePasswordsCsv';
import { useLocalStorage } from '../../tools/useLocalStorage';
import { CsvImportPanel } from './CsvImportPanel';
import { ManualEntryPanel, type CredentialFormData } from './ManualEntryPanel';

export type CredentialEntry = {
  id: string;
  name: string;
  url: string;
  username: string;
  password: string;
  note: string;
};

const STORAGE_KEY = 'dashboard-credentials';
const CRED_TABLE_HEADER_LABELS = ['標題', '網站', '帳號', '密碼', '備註', ''] as const;

const credThBase = 'border-b border-dash bg-dash-surface-2 px-4 py-2.5';
const credThLabel =
  'whitespace-nowrap text-left text-[0.72rem] font-semibold uppercase tracking-wide text-dash-muted';

function newId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function ellipsize(s: string, max = 48): string {
  const t = s.trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max)}…`;
}

function normalizeCredential(
  row: Partial<CredentialEntry> & { label?: string }
): CredentialEntry {
  return {
    id: row.id ?? newId(),
    name: (row.name ?? row.label ?? '').trim(),
    url: (row.url ?? '').trim(),
    username: (row.username ?? '').trim(),
    password: row.password ?? '',
    note: (row.note ?? '').trim(),
  };
}

function toCredentialEntry(input: ImportedCredential): CredentialEntry {
  return {
    id: newId(),
    name: input.name.trim(),
    url: input.url.trim(),
    username: input.username.trim(),
    password: input.password,
    note: input.note.trim(),
  };
}

const EMPTY_FORM: CredentialFormData = {
  name: '',
  url: '',
  username: '',
  password: '',
  note: '',
};

export function CredentialsPanel() {
  const [rows, setRows] = useLocalStorage<CredentialEntry[]>(STORAGE_KEY, []);
  const [entryMode, setEntryMode] = useState<'manual' | 'import'>('manual');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<CredentialFormData>(EMPTY_FORM);

  const normalizedRows = useMemo(
    () => rows.map((row) => normalizeCredential(row)),
    [rows]
  );

  const pendingRow = useMemo(
    () => normalizedRows.find((r) => r.id === pendingDeleteId),
    [normalizedRows, pendingDeleteId]
  );

  function setFormField(key: keyof CredentialFormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function add() {
    const name = form.name.trim();
    if (!name) return;

    setRows((prev) => [
      ...prev,
      {
        id: newId(),
        name,
        url: form.url.trim(),
        username: form.username.trim(),
        password: form.password,
        note: form.note.trim(),
      },
    ]);
    setForm(EMPTY_FORM);
  }

  function remove(id: string) {
    setRows((prev) => prev.filter((r) => r.id !== id));
    setVisible((v) => {
      const next = { ...v };
      delete next[id];
      return next;
    });
  }

  function toggleShow(id: string) {
    setVisible((v) => ({ ...v, [id]: !v[id] }));
  }

  function openImportPicker() {
    fileInputRef.current?.click();
  }

  function switchEntryMode(mode: 'manual' | 'import') {
    setEntryMode(mode);
    setImportError('');
    setImportSuccess('');
  }

  async function onImportFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setImportError('');
    setImportSuccess('');

    try {
      const importedRows = await readChromePasswordsCsvFile(file);
      const nextRows = importedRows
        .map(toCredentialEntry)
        .filter((row) => row.name !== '');

      if (nextRows.length === 0) {
        throw new Error('找不到可匯入資料：name 欄位不可為空白。');
      }

      setRows((prev) => [...prev, ...nextRows]);
      setImportSuccess(`已成功匯入 ${nextRows.length} 筆資料。`);
    } catch (error) {
      setImportError(
        error instanceof Error ? error.message : '匯入失敗，請確認 CSV 格式。'
      );
    }
  }

  return (
    <section className={panelSection} aria-labelledby="creds-heading">
      <h2 id="creds-heading" className={panelTitle}>
        帳號密碼紀錄
      </h2>
      <div className={alertWarn} role="status">
        <strong>安全提醒：</strong>
        此區資料僅以純文字存在瀏覽器的 localStorage，沒有加密，不適合存放真正重要的密碼。正式環境請使用
        Bitwarden、1Password 等密碼管理工具。
      </div>
      <p className={panelDesc}>
        可在此記錄常用帳號（範例／測試用途）或匯入 Chrome 密碼 CSV，並可選擇暫時顯示密碼。
      </p>

      <div
        className="mb-3 inline-flex rounded-dash-sm border border-dash bg-dash-surface p-1"
        role="tablist"
        aria-label="新增資料方式"
      >
        <button
          type="button"
          role="tab"
          aria-selected={entryMode === 'manual'}
          className={cn(
            'rounded-dash-sm px-3 py-1.5 text-sm font-semibold transition-colors',
            entryMode === 'manual'
              ? 'bg-sky-400/20 text-dash-accent'
              : 'text-dash-muted hover:bg-white/5'
          )}
          onClick={() => switchEntryMode('manual')}
        >
          手動輸入
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={entryMode === 'import'}
          className={cn(
            'rounded-dash-sm px-3 py-1.5 text-sm font-semibold transition-colors',
            entryMode === 'import'
              ? 'bg-sky-400/20 text-dash-accent'
              : 'text-dash-muted hover:bg-white/5'
          )}
          onClick={() => switchEntryMode('import')}
        >
          匯入 CSV
        </button>
      </div>

      <Card>
        {entryMode === 'manual' ? (
          <ManualEntryPanel
            form={form}
            onFieldChange={setFormField}
            onSubmit={add}
          />
        ) : (
          <CsvImportPanel
            onImportClick={openImportPicker}
            importSuccess={importSuccess}
            importError={importError}
          />
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={onImportFileChange}
        />
      </Card>

      <div className="mt-5 overflow-x-auto rounded-dash border border-dash bg-dash-surface">
        <table className="cred-table-responsive min-w-[980px] w-full border-collapse text-sm">
          <thead>
            <tr>
              {CRED_TABLE_HEADER_LABELS.map((label, i) => (
                <th
                  key={i}
                  scope="col"
                  className={cn(credThBase, label !== '' && credThLabel)}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="border-b border-dash px-4 py-6 text-center text-dash-muted last:border-b-0"
                >
                  尚無紀錄，請用上方表單新增。
                </td>
              </tr>
            )}
            {normalizedRows.map((r) => (
              <tr key={r.id}>
                <td className="border-b border-dash px-4 py-2.5 align-middle last:border-b-0 whitespace-nowrap">
                  {r.name || '—'}
                </td>
                <td className="border-b border-dash px-4 py-2.5 align-middle last:border-b-0">
                  {r.url ? (
                    <a
                      className="text-dash-accent underline-offset-2 hover:underline"
                      href={r.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {r.url}
                    </a>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="border-b border-dash px-4 py-2.5 align-middle last:border-b-0">
                  {r.username || '—'}
                </td>
                <td className="border-b border-dash px-4 py-2.5 align-middle last:border-b-0 min-w-[170px]">
                  <div className="flex flex-col items-start gap-1.5">
                    <span className="font-mono whitespace-nowrap">
                      {visible[r.id] ? r.password || '—' : '••••••••'}
                    </span>
                    <button
                      type="button"
                      className={cn(btnSecondary, btnTiny)}
                      onClick={() => toggleShow(r.id)}
                    >
                      {visible[r.id] ? '隱藏' : '顯示'}
                    </button>
                  </div>
                </td>
                <td className="border-b border-dash px-4 py-2.5 align-middle text-sm last:border-b-0">
                  {r.note || '—'}
                </td>
                <td className="border-b border-dash px-4 py-2.5 align-middle last:border-b-0">
                  <button
                    type="button"
                    className={cn(btnTiny, btnGhostDanger, 'min-w-[4rem] whitespace-nowrap')}
                    onClick={() => setPendingDeleteId(r.id)}
                  >
                    刪除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={pendingDeleteId !== null}
        message={
          pendingRow
            ? `將刪除「${ellipsize(pendingRow.name)}」項目，無法復原。`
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
