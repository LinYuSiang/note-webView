import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { cardShell } from '../../styles/dashboard-classes';

export type CardProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

/** 共用卡片外殼（Tailwind） */
export function Card({ className, children, ...rest }: CardProps) {
  return (
    <div className={cn(cardShell, className)} {...rest}>
      {children}
    </div>
  );
}
