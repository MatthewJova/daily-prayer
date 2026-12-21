"use client";

import { useCallback, useState } from "react";

import DailyDate from "@/components/DailyDate";
import DailyQuote from "@/components/DailyQuote";
import DailyVerse from "@/components/DailyVerse";
import DailyVerseNotifier from "@/components/DailyVerseNotifier";
import DonateModal from "@/components/DonateModal";
import {
  ArrowIcon,
  CrossIcon,
  EyeIcon,
  HeartIcon,
  PenIcon,
  QuoteIcon,
  SparkleIcon,
} from "@/components/Icons";
import PrayerCardModal from "@/components/PrayerCardModal";
import PrayerFormModal from "@/components/PrayerFormModal";
import ThemeToggle from "@/components/ThemeToggle";
import type { Verse } from "@/lib/types";

type LandingProps = {
  verse: Verse;
  quote: string;
  today: string;
};

type ModalName = "card" | "form" | "donate" | null;

export default function Landing({ verse, quote, today }: LandingProps) {
  const [modal, setModal] = useState<ModalName>(null);

  const close = useCallback(() => setModal(null), []);
  const openCard = useCallback(() => setModal("card"), []);
  const openForm = useCallback(() => setModal("form"), []);
  const openDonate = useCallback(() => setModal("donate"), []);

  return (
    <main className="relative min-h-screen overflow-hidden bg-canvas">
      <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-5xl flex-col px-5 pb-10 pt-7 sm:px-8 sm:pt-9">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-solid text-on-accent shadow-lg">
              <CrossIcon className="h-6 w-6" />
            </span>
            <div>
              <p className="text-base font-semibold leading-tight tracking-tight">
                Daily Prayer
              </p>
              <p className="text-xs text-muted">tempat berdoa bersama</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full border border-line bg-card px-4 py-2 text-xs font-medium text-clay sm:inline-flex">
              satu doa untuk hari ini
            </span>
            <ThemeToggle />
            <DailyVerseNotifier />
          </div>
        </header>

        <section className="mt-14 sm:mt-20">
          <DailyDate fallback={today} />
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-[1.12] tracking-tight sm:text-6xl">
            Satu doa kecil,{" "}
            <span className="text-accent">beban jadi lebih ringan.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Lihat doa yang dititipkan orang lain, atau titipkan doamu sendiri.
            Tempat ini dibuat sederhana dan terbuka untuk siapa pun yang butuh
            kekuatan hari ini.
          </p>
        </section>

        <section className="mt-10 grid gap-5 md:grid-cols-[1.15fr_0.85fr]">
          <article className="card-soft rounded-3xl p-7 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              <SparkleIcon className="h-4 w-4" />
              Firman hari ini
            </div>
            <DailyVerse fallback={verse} />
          </article>

          <article className="relative overflow-hidden rounded-3xl border border-line bg-subtle p-7 sm:p-8">
            <QuoteIcon className="absolute right-6 top-6 h-12 w-12 text-accent opacity-20" />
            <DailyQuote fallback={quote} />
            <p className="mt-6 text-xs text-muted">
              Ambil yang kamu butuhkan hari ini.
            </p>
          </article>
        </section>

        <section className="mt-10">
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">
            Mau ikut serta hari ini?
          </h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={openCard}
              className="group card-soft flex w-full items-start gap-4 rounded-2xl p-5 text-left transition hover:-translate-y-0.5 hover:shadow-xl sm:p-6"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-subtle text-accent">
                <EyeIcon className="h-6 w-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold leading-snug">
                  Lihat doa orang lain
                </span>
                <span className="mt-2 block text-xs leading-relaxed text-muted">
                  Baca doa yang mereka titipkan — mungkin ada yang mendoakanmu
                  hari ini.
                </span>
              </span>
              <ArrowIcon className="hidden h-5 w-5 shrink-0 text-accent opacity-60 transition group-hover:translate-x-0.5 sm:block" />
            </button>

            <button
              type="button"
              onClick={openForm}
              className="group card-soft flex w-full items-start gap-4 rounded-2xl p-5 text-left transition hover:-translate-y-0.5 hover:shadow-xl sm:p-6"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-subtle text-clay">
                <PenIcon className="h-6 w-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold leading-snug">
                  Titipkan doa
                </span>
                <span className="mt-2 block text-xs leading-relaxed text-muted">
                  Tulis doa untuk orang lain. Nama boleh anonymous.
                </span>
              </span>
              <ArrowIcon className="hidden h-5 w-5 shrink-0 text-clay opacity-70 transition group-hover:translate-x-0.5 sm:block" />
            </button>
          </div>
        </section>

        <section className="mt-12 rounded-3xl border border-line bg-gradient-to-br from-card to-subtle p-7 text-center sm:mt-14 sm:p-9">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-card text-clay">
            <HeartIcon className="h-6 w-6" />
          </span>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Help us to keep help others
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Feel free to donate.
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted">
            Tempat ini sengaja dibuat sederhana dan terbuka. Jika satu doa
            pernah menguatkanmu, bantuanmu membantu doa itu tetap sampai ke
            orang lain.
          </p>
          <button
            type="button"
            onClick={openDonate}
            className="btn-primary mt-6 px-7 py-3.5 text-sm"
          >
            Lihat cara donasi
            <ArrowIcon className="h-4 w-4" />
          </button>
          <p className="mt-4 text-xs text-muted">
            charity · open heart · no obligation
          </p>
        </section>

        <footer className="mt-auto flex flex-col items-center justify-between gap-3 pt-10 text-xs text-muted sm:flex-row">
          <p>Daily Prayer · dibuat untuk berbagi kekuatan.</p>
          <p className="inline-flex items-center gap-1.5">
            <SparkleIcon className="h-4 w-4" />
            doa kecil · setiap hari
          </p>
        </footer>
      </div>

      <PrayerCardModal open={modal === "card"} onClose={close} onWrite={openForm} />
      <PrayerFormModal open={modal === "form"} onClose={close} />
      <DonateModal open={modal === "donate"} onClose={close} />
    </main>
  );
}
