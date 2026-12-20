"use client";

import { useCallback, useState } from "react";

import DonateModal from "@/components/DonateModal";
import {
  ArrowIcon,
  CrossIcon,
  EyeIcon,
  HeartIcon,
  LockIcon,
  PenIcon,
  QuoteIcon,
  SparkleIcon,
} from "@/components/Icons";
import PrayerCardModal from "@/components/PrayerCardModal";
import PrayerFormModal from "@/components/PrayerFormModal";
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
    <main className="relative min-h-screen overflow-hidden bg-cream">
      <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-5xl flex-col px-5 pb-10 pt-7 sm:px-8 sm:pt-9">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose text-white shadow-lg shadow-rose/25">
              <CrossIcon className="h-6 w-6" />
            </span>
            <div>
              <p className="text-base font-semibold leading-tight tracking-tight">
                Daily Prayer
              </p>
              <p className="text-xs text-muted">tempat berdoa bersama</p>
            </div>
          </div>
          <span className="hidden rounded-full border border-rose/20 bg-white/70 px-4 py-2 text-xs font-medium text-rose-dark sm:inline-flex">
            Gratis · Tanpa login
          </span>
        </header>

        <section className="mt-14 sm:mt-20">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rose">
            Doa harian · {today}
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-[1.12] tracking-tight sm:text-6xl">
            Satu doa kecil,{" "}
            <span className="text-rose">beban jadi lebih ringan.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Ambil doa dari orang lain, atau titipkan doamu sendiri. Tempat ini
            dibuat sederhana, gratis, dan terbuka untuk siapa pun yang butuh
            kekuatan hari ini.
          </p>
        </section>

        <section className="mt-10 grid gap-5 md:grid-cols-[1.15fr_0.85fr]">
          <article className="card-soft rounded-3xl p-7 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-rose">
              <SparkleIcon className="h-4 w-4" />
              Firman hari ini
            </div>
            <blockquote className="mt-5 font-serif text-xl leading-relaxed sm:text-[1.6rem]">
              “{verse.text}”
            </blockquote>
            <p className="mt-6 text-sm font-semibold text-rose-dark">
              — {verse.reference}
            </p>
          </article>

          <article className="relative overflow-hidden rounded-3xl border border-white/80 bg-[#f3effb] p-7 sm:p-8">
            <QuoteIcon className="absolute right-6 top-6 h-12 w-12 text-lilac/20" />
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-lilac">
              Kata penguat hari ini
            </div>
            <p className="relative mt-5 text-lg leading-relaxed sm:text-xl">
              “{quote}”
            </p>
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
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose/12 text-rose">
                <EyeIcon className="h-6 w-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold leading-snug">
                  Get to know what people want to pray about you
                </span>
                <span className="mt-2 block text-xs leading-relaxed text-muted">
                  Baca doa dari orang lain, lalu doakan mereka hari ini.
                </span>
              </span>
              <ArrowIcon className="hidden h-5 w-5 shrink-0 text-rose/60 transition group-hover:translate-x-0.5 sm:block" />
            </button>

            <button
              type="button"
              onClick={openForm}
              className="group card-soft flex w-full items-start gap-4 rounded-2xl p-5 text-left transition hover:-translate-y-0.5 hover:shadow-xl sm:p-6"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold/15 text-gold">
                <PenIcon className="h-6 w-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold leading-snug">
                  Pray for others
                </span>
                <span className="mt-2 block text-xs leading-relaxed text-muted">
                  Tulis doa untuk orang lain. Nama boleh anonymous.
                </span>
              </span>
              <ArrowIcon className="hidden h-5 w-5 shrink-0 text-gold/70 transition group-hover:translate-x-0.5 sm:block" />
            </button>
          </div>
        </section>

        <section className="mt-12 rounded-3xl border border-gold/25 bg-gradient-to-br from-[#fff6e9] to-[#fff0f3] p-7 text-center sm:mt-14 sm:p-9">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/80 text-gold">
            <HeartIcon className="h-6 w-6" />
          </span>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-rose">
            Help us to keep help others
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Feel free to donate.
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted">
            Tempat ini sengaja dibuat gratis. Jika satu doa pernah menguatkanmu,
            bantuanmu membantu doa itu tetap sampai ke orang lain.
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
            <LockIcon className="h-4 w-4" />
            Gratis · Tanpa login · Tanpa data pribadi
          </p>
        </footer>
      </div>

      <PrayerCardModal open={modal === "card"} onClose={close} onWrite={openForm} />
      <PrayerFormModal open={modal === "form"} onClose={close} />
      <DonateModal open={modal === "donate"} onClose={close} />
    </main>
  );
}
