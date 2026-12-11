'use client';

import { Bookmark, BookmarkCheck } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import type { KeepState, WeeklyInput } from '../../_lib/types';

export type CsrProps = {
  input: WeeklyInput;
  keep: KeepState;
  setKeep: (updater: (prev: KeepState) => KeepState) => void;
};

export function KeepButton({
  kept,
  onToggle,
  label,
  disabled,
  disabledLabel,
}: {
  kept: boolean;
  onToggle: () => void;
  label: string;
  disabled?: boolean;
  disabledLabel?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={kept}
      disabled={disabled}
      onClick={onToggle}
      className={cn(
        'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 print:hidden',
        kept
          ? 'border-brand-foreground bg-brand text-brand-foreground'
          : 'bg-background hover:bg-muted',
      )}
    >
      {kept ? (
        <BookmarkCheck className="size-3.5" aria-hidden="true" />
      ) : (
        <Bookmark className="size-3.5" aria-hidden="true" />
      )}
      {disabled && disabledLabel ? disabledLabel : kept ? '킵했어요' : label}
    </button>
  );
}

export function PartHeader({
  id,
  part,
  title,
  description,
}: {
  id: string;
  part: string;
  title: string;
  description?: ReactNode;
}) {
  return (
    <header
      id={id}
      className="scroll-mt-20 space-y-1.5 border-b-2 border-foreground pb-3"
    >
      <p className="text-xs font-black tracking-widest text-muted-foreground">
        {part}
      </p>
      <h2 className="text-2xl font-black tracking-tight">{title}</h2>
      {description ? (
        <p className="text-sm leading-6 text-muted-foreground">{description}</p>
      ) : null}
    </header>
  );
}

export function SubHeader({
  label,
  title,
  aside,
}: {
  label: string;
  title: string;
  aside?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end gap-2">
      <h3 className="text-lg font-bold">
        <span className="mr-1.5 text-muted-foreground">{label}</span>
        {title}
      </h3>
      {aside ? <div className="ml-auto">{aside}</div> : null}
    </div>
  );
}

export function NextWeekNote({ children }: { children: ReactNode }) {
  return (
    <p className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
      🔜 {children}
    </p>
  );
}

export function toggleKeepList(list: string[], id: string) {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}
