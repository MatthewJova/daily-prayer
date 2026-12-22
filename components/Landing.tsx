"use client";

import { useCallback, useState } from "react";

import DailyDate from "@/components/DailyDate";
import DailyQuote from "@/components/DailyQuote";
import DailyVerse from "@/components/DailyVerse";
import DailyVerseNotifier from "@/components/DailyVerseNotifier";
import DonateModal from "@/components/DonateModal";
import OnboardingTour from "@/components/OnboardingTour";
import {
  ArrowIcon,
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
  const [tourKey, setTourKey] = useState(0);

  const replayTour = useCallback(() => setTourKey((key) => key + 1), []);
  const close = useCallback(() => setModal(null), []);
  const openCard = useCallback(() => setModal("card"), []);
  const openForm = useCallback(() => setModal("form"), []);
  const openDonate = useCallback(() => setModal("donate"), []);

  return (
    <main className="relative min-h-screen overflow-hidden bg-canvas text-primary">
      <div
        className="hero-glow pointer-events-none absolute inset-0"
        aria-hidden="true"
      />

      <div className="relative mx-auto flex min-h-screen w-full max-w-5xl flex-col px-5 pb-10 pt-7 sm:px-6 sm:pt-9">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div>
              <p className="text-base font-semibold leading-tight tracking-tight">
                Your Prayer
              </p>
              <p className="text-xs text-muted">tempat berdoa bersama</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={replayTour}
              aria-label="Tampilkan panduan"
              title="Tampilkan panduan"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-sm font-semibold text-muted transition hover:text-primary"
            >
              ?
            </button>
            <ThemeToggle />
            <DailyVerseNotifier />
          </div>
        </header>

        <section className="mt-12 sm:mt-16">
          <DailyDate fallback={today} />
          <h1 className="mt-4 text-4xl font-semibold leading-[1.15] tracking-tight sm:text-5xl">
            Satu doa kecil,{" "}
            <span className="text-accent">beban jadi lebih ringan.</span>
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
            Lihat doa yang dititipkan orang lain, atau titipkan doamu sendiri.
            Tempat ini dibuat sederhana dan terbuka untuk siapa pun yang butuh
            kekuatan hari ini.
          </p>
        </section>

        <section className="mt-10 grid gap-5 md:grid-cols-[1.15fr_0.85fr]">
          <article
            data-tour="verse"
            className="card-soft paper-grain card-enter rounded-[20px] p-6 sm:p-8"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              <SparkleIcon className="h-4 w-4" />
              Firman hari ini
            </div>
            <DailyVerse fallback={verse} />
          </article>

          <article
            data-tour="quote"
            className="card-soft paper-grain card-enter relative overflow-hidden rounded-[20px] p-6 sm:p-8"
          >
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
              data-tour="see-prayers"
              onClick={openCard}
              className="group card-soft flex w-full items-start gap-4 rounded-[20px] p-5 text-left transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">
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
              data-tour="write-prayer"
              onClick={openForm}
              className="group card-soft flex w-full items-start gap-4 rounded-[20px] p-5 text-left transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-clay">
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

        <section
          data-tour="donate"
          className="card-soft paper-grain mt-10 rounded-[20px] p-6 text-center sm:p-8"
        >
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-clay">
            <HeartIcon className="h-6 w-6" />
          </span>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Help us to keep help others
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Feel free to donate.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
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
          <p>Your Prayer · dibuat untuk berbagi kekuatan.</p>
          <p className="inline-flex items-center gap-1.5">
            <SparkleIcon className="h-4 w-4" />
            doa kecil · setiap hari
          </p>
        </footer>
      </div>

      <OnboardingTour enabled={modal === null} replayToken={tourKey} />
      <PrayerCardModal open={modal === "card"} onClose={close} onWrite={openForm} />
      <PrayerFormModal open={modal === "form"} onClose={close} />
      <DonateModal open={modal === "donate"} onClose={close} />
    </main>
  );
}
