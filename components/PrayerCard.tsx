"use client";

import type { ReactNode } from "react";

import { HeartIcon } from "@/components/Icons";
import {
  prayerThemeLabel,
  prayerThemes,
  type PrayerThemeKey,
} from "@/lib/prayer-theme";
import type { Prayer } from "@/lib/types";

type ShellProps = {
  themeKey: PrayerThemeKey;
  deck?: boolean;
  className?: string;
  children: ReactNode;
};

function PrayerCardShell({ themeKey, deck = false, className = "", children }: ShellProps) {
  return (
    <div
      data-prayer-theme={themeKey}
      className={`card-soft paper-grain relative isolate rounded-[20px] p-6 sm:p-8 ${className}`}
    >
      {deck && (
        <>
          <span aria-hidden="true" className="deck-back deck-back-one" />
          <span aria-hidden="true" className="deck-back deck-back-two" />
        </>
      )}
      {children}
    </div>
  );
}

type PrayerReadCardProps = {
  prayer: Prayer;
  themeKey: PrayerThemeKey;
  blessed: boolean;
  onBless: () => void;
  count: number;
  meta?: ReactNode;
  actions?: ReactNode;
  deck?: boolean;
  className?: string;
};

export function PrayerReadCard({
  prayer,
  themeKey,
  blessed,
  onBless,
  count,
  meta,
  actions,
  deck = false,
  className,
}: PrayerReadCardProps) {
  return (
    <PrayerCardShell themeKey={themeKey} deck={deck} className={className}>
      <header className="flex items-start justify-between gap-3">
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className="h-[7px] w-[7px] shrink-0 rounded-full bg-[var(--theme-dot)]"
          />
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
            {prayerThemeLabel(themeKey)}
          </span>
        </span>
        {meta && <span className="text-[11px] text-muted">{meta}</span>}
      </header>

      <p className="mt-5 whitespace-pre-line font-serif text-[17px] leading-[1.8] text-primary sm:text-[19px]">
        {prayer.prayer}
      </p>

      <footer className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4">
        <div className="mr-auto min-w-0">
          <p
            className={`truncate text-sm ${
              prayer.isAnonymous ? "italic text-muted" : "font-semibold text-primary"
            }`}
          >
            {prayer.name}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          <button
            type="button"
            onClick={onBless}
            disabled={blessed}
            className={`btn-ghost px-4 py-2 text-xs ${
              blessed ? "border-accent bg-[var(--accent-soft)] text-primary" : ""
            }`}
          >
            <HeartIcon
              className={`h-4 w-4 ${blessed ? "text-accent amin-pop" : ""}`}
            />
            <span>
              {blessed ? "Amin, sudah didoakan" : "Amin, saya sudah mendoakan"}
            </span>
            <span className="tabular-nums text-xs text-muted" aria-live="polite">
              {count}
            </span>
          </button>
        </div>
      </footer>
    </PrayerCardShell>
  );
}

type PrayerInputCardProps = {
  themeKey: PrayerThemeKey;
  onThemeChange: (key: PrayerThemeKey) => void;
  children: ReactNode;
  footer: ReactNode;
  className?: string;
};

export function PrayerInputCard({
  themeKey,
  onThemeChange,
  children,
  footer,
  className,
}: PrayerInputCardProps) {
  return (
    <PrayerCardShell themeKey={themeKey} className={className}>
      <header className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
          Tulis di kartu doa
        </p>
        <span
          aria-hidden="true"
          className="h-[7px] w-[7px] rounded-full bg-[var(--theme-dot)]"
        />
      </header>

      <div className="mt-5">{children}</div>

      <div
        role="group"
        aria-label="Tema doa"
        className="mt-6 flex flex-wrap gap-2 border-t border-line pt-4"
      >
        {prayerThemes.map((theme) => {
          const selected = theme.key === themeKey;
          return (
            <button
              key={theme.key}
              type="button"
              data-prayer-theme={theme.key}
              aria-pressed={selected}
              onClick={() => onThemeChange(theme.key)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] transition-colors duration-300 ${
                selected
                  ? "border-accent bg-[var(--accent-soft)] text-primary"
                  : "border-line text-muted hover:text-primary"
              }`}
            >
              <span
                aria-hidden="true"
                className="h-[7px] w-[7px] rounded-full bg-[var(--theme-dot)]"
              />
              {theme.label}
            </button>
          );
        })}
      </div>

      <footer className="mt-6 border-t border-line pt-4">{footer}</footer>
    </PrayerCardShell>
  );
}

export default PrayerReadCard;
