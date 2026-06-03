import { useCallback, useEffect, useId, useRef, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/cn';

export type ConfirmDialogProps = {
  open: boolean;
  /** 標題，預設「確認要刪除嗎？」 */
  title?: string;
  /** 補充說明（選填），顯示在標題下方 */
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  open,
  title = '確認要刪除嗎？',
  message = '',
  confirmLabel = '刪除',
  cancelLabel = '取消',
  danger = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId();
  const descId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const hasMessage = Boolean(message.trim());

  const handleBackdropMouseDown = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      if (e.target === e.currentTarget) onCancel();
    },
    [onCancel]
  );

  useEffect(() => {
    if (!open) return;

    cancelRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      }
    };
    document.addEventListener('keydown', onKey);

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onCancel]);

  if (!open) return null;

  const confirmBtn = cn(
    'min-w-[4.5rem] cursor-pointer rounded-lg border px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-[3px]',
    danger
      ? 'border-red-600 bg-red-600 text-white hover:border-red-700 hover:bg-red-700 focus:ring-red-500/45'
      : 'border-sky-500 bg-sky-500 text-white hover:border-sky-600 hover:bg-sky-600 focus:ring-sky-500/45'
  );

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-900/65 p-5 backdrop-blur-sm"
      role="presentation"
      onMouseDown={handleBackdropMouseDown}
    >
      <div
        className="w-full max-w-[22rem] overflow-hidden rounded-xl border border-slate-200 bg-white font-sans text-slate-900 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={hasMessage ? descId : undefined}
      >
        <div className="px-5 pb-4 pt-5">
          <h2
            id={titleId}
            className="m-0 text-[1.0625rem] font-bold leading-snug tracking-tight text-slate-900"
          >
            {title}
          </h2>
          {hasMessage && (
            <p
              id={descId}
              className="mb-0 mt-2.5 text-sm leading-snug text-slate-500"
            >
              {message}
            </p>
          )}
        </div>
        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
          <button
            type="button"
            className={confirmBtn}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
          <button
            ref={cancelRef}
            type="button"
            className="min-w-[4.5rem] cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:border-slate-400 hover:bg-slate-100 focus:outline-none focus:ring-[3px] focus:ring-sky-500/45"
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
