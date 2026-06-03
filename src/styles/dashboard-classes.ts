/**
 * 共用 Tailwind class 片段（以 utility 為主，減少 JSX 重複）
 */
export const panelSection = 'animate-fade-in';
export const panelTitle = 'mb-1.5 text-xl font-semibold text-dash-text';
export const panelDesc =
  'mb-5 text-[0.9rem] leading-snug text-dash-muted last:mb-0';

export const inputBase =
  'w-full box-border rounded-dash-sm border border-dash bg-dash-surface-2 px-3 py-2 text-[0.95rem] text-dash-text focus:border-sky-400/45 focus:outline-none focus:ring-[3px] focus:ring-sky-400/25';

export const textareaBase = `${inputBase} min-h-[200px] resize-y leading-snug`;

export const fieldLabel =
  'flex flex-col gap-1.5 text-[0.78rem] font-semibold uppercase tracking-wide text-dash-muted';

export const srOnly =
  'absolute h-px w-px overflow-hidden whitespace-nowrap p-0 -m-px border-0 [clip:rect(0,0,0,0)]';

export const btnBase =
  'cursor-pointer rounded-dash-sm border px-4 py-2 text-sm font-semibold transition-[filter,border-color,background-color,color] duration-150 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50';

export const btnPrimary =
  `${btnBase} border-transparent bg-gradient-to-br from-sky-500 to-indigo-500 text-white hover:brightness-110`;

export const btnSecondary = `${btnBase} border-sky-400/25 bg-dash-surface text-dash-accent`;

export const btnGhost = `${btnBase} border-dash bg-transparent text-dash-text hover:bg-white/10`;

/** 預設與 ghost 相同邊框；hover 時轉為危險色系（勿再疊 btnGhost，避免 border-transparent） */
export const btnGhostDanger = `${btnBase} border-dash bg-transparent text-dash-text hover:border-red-400/35 hover:bg-red-400/10 hover:text-dash-danger`;

export const btnDanger = `${btnBase} border-red-400/35 text-dash-danger`;

export const btnTiny = 'px-2 py-1 text-xs font-semibold';

export const alertWarn =
  'mb-4 rounded-dash-sm border border-amber-400/35 bg-amber-400/10 px-4 py-3 text-[0.82rem] leading-snug text-amber-300 [&_strong]:text-amber-200';

export const cardShell =
  'rounded-dash border border-dash bg-dash-surface p-5 shadow-card';
