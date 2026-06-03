import { cn } from '../../lib/cn';
import { btnPrimary, fieldLabel, inputBase } from '../../styles/dashboard-classes';

export type CredentialFormData = {
  name: string;
  url: string;
  username: string;
  password: string;
  note: string;
};

type ManualFieldConfig = {
  key: keyof CredentialFormData;
  label: string;
  type: 'text' | 'password';
  placeholder?: string;
  autoComplete?: string;
  stretch?: boolean;
};

const MANUAL_FIELDS: ManualFieldConfig[] = [
  {
    key: 'name',
    label: '標題',
    type: 'text',
    placeholder: '例如：公司信箱',
  },
  { key: 'url', label: '網站', type: 'text', placeholder: 'https://example.com' },
  { key: 'username', label: '帳號', type: 'text', autoComplete: 'off' },
  {
    key: 'password',
    label: '密碼',
    type: 'password',
    autoComplete: 'new-password',
  },
  { key: 'note', label: '備註（選填）', type: 'text', stretch: true },
];

export type ManualEntryPanelProps = {
  form: CredentialFormData;
  onFieldChange: (key: keyof CredentialFormData, value: string) => void;
  onSubmit: () => void;
};

export function ManualEntryPanel({
  form,
  onFieldChange,
  onSubmit,
}: ManualEntryPanelProps) {
  return (
    <>
      <div className="mb-4 grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-x-4 gap-y-3">
        {MANUAL_FIELDS.map((field) => (
          <label
            key={field.key}
            className={cn(
              fieldLabel,
              field.stretch && 'col-span-full w-full md:col-span-auto'
            )}
          >
            {field.label}
            <input
              type={field.type}
              className={cn(inputBase, 'normal-case')}
              placeholder={field.placeholder}
              autoComplete={field.autoComplete}
              value={form[field.key]}
              onChange={(e) => onFieldChange(field.key, e.target.value)}
            />
          </label>
        ))}
      </div>
      <button type="button" className={cn(btnPrimary, 'w-fit')} onClick={onSubmit}>
        新增紀錄
      </button>
    </>
  );
}
