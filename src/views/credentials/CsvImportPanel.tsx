import { cn } from '../../lib/cn';
import { btnSecondary } from '../../styles/dashboard-classes';

export type CsvImportPanelProps = {
  onImportClick: () => void;
  importSuccess: string;
  importError: string;
};

export function CsvImportPanel({
  onImportClick,
  importSuccess,
  importError,
}: CsvImportPanelProps) {
  return (
    <div className="space-y-2">
      <p className="text-sm text-dash-muted">
        匯入檔案需包含欄位：name, url, username, password, note。
      </p>
      <button
        type="button"
        className={cn(btnSecondary, 'w-fit')}
        onClick={onImportClick}
      >
        匯入 Chrome 密碼 CSV
      </button>
      {importSuccess ? (
        <p className="mt-2 text-sm text-emerald-500">{importSuccess}</p>
      ) : null}
      {importError ? <p className="mt-2 text-sm text-red-400">{importError}</p> : null}
    </div>
  );
}
