import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

/** 合併 Tailwind class，自動處理衝突屬性 */
export function cn(
  ...parts: Array<string | number | boolean | null | undefined>
): string {
  return twMerge(clsx(parts));
}
