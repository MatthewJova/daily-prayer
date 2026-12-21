"use client";

import { useState, type FormEvent } from "react";

import { ArrowIcon, CheckIcon, HeartIcon } from "@/components/Icons";
import Modal from "@/components/Modal";
import { PrayerInputCard } from "@/components/PrayerCard";
import { type PrayerThemeKey } from "@/lib/prayer-theme";
import { findBannedWord } from "@/lib/validation";

type PrayerFormModalProps = {
  open: boolean;
  onClose: () => void;
};

const MAX_LENGTH = 500;

export default function PrayerFormModal({ open, onClose }: PrayerFormModalProps) {
  const [name, setName] = useState("");
  const [prayer, setPrayer] = useState("");
  const [themeKey, setThemeKey] = useState<PrayerThemeKey>("general");
  const [anonymous, setAnonymous] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const badWord = findBannedWord(prayer) ?? (!anonymous ? findBannedWord(name) : null);

  const reset = () => {
    setName("");
    setPrayer("");
    setThemeKey("general");
    setAnonymous(false);
    setHoneypot("");
    setError("");
    setSent(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/prayers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          prayer,
          isAnonymous: anonymous,
          company: honeypot,
        }),
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) throw new Error(data.error ?? "Doa belum tersimpan.");

      setSent(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Coba lagi, ya.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Pray for others">
      {sent ? (
        <div className="px-1 py-4 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-subtle text-accent">
            <CheckIcon className="h-8 w-8" />
          </span>
          <h2 className="mt-5 text-2xl font-semibold tracking-tight">
            Terima kasih sudah berdoa.
          </h2>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">
            Doa kamu sudah tersimpan. Suatu hari, doa ini bisa menjadi kekuatan
            bagi orang yang sedang membutuhkannya.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={reset}
              className="btn-ghost px-5 py-3 text-sm"
            >
              Tulis doa lagi
            </button>
            <button
              type="button"
              onClick={() => {
                reset();
                onClose();
              }}
              className="btn-primary px-6 py-3 text-sm"
            >
              Selesai
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="pr-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Pray for others
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Titipkan doamu di sini.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Tulis doa atau permintaan untuk orang lain. Nama boleh disembunyikan,
              tidak perlu login.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6">
            <div className="honeypot" aria-hidden="true">
              <label htmlFor="company">Perusahaan</label>
              <input
                id="company"
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(event) => setHoneypot(event.target.value)}
              />
            </div>

            <PrayerInputCard
              themeKey={themeKey}
              onThemeChange={setThemeKey}
              footer={
                <>
                  <label className="flex w-fit cursor-pointer items-center gap-2.5 text-sm text-muted">
                    <input
                      type="checkbox"
                      checked={anonymous}
                      onChange={() => {
                        setAnonymous((current) => {
                          if (!current) setName("");
                          return !current;
                        });
                      }}
                      className="h-4 w-4 accent-accent-solid"
                    />
                    Kirim sebagai Anonymous
                  </label>
                  <button
                    type="submit"
                    disabled={submitting || prayer.trim().length < 10}
                    className="btn-primary mt-4 w-full px-6 py-3.5 text-sm"
                  >
                    <HeartIcon className="h-4 w-4" />
                    {submitting ? "Mengirim doa..." : "Kirim doa"}
                    {!submitting && <ArrowIcon className="h-4 w-4" />}
                  </button>
                </>
              }
            >
              <div>
                <label htmlFor="prayer-name" className="text-sm font-semibold">
                  Nama kamu
                </label>
                <input
                  id="prayer-name"
                  type="text"
                  className="field mt-2"
                  placeholder={anonymous ? "Anonymous" : "Nama atau panggilan"}
                  maxLength={40}
                  value={anonymous ? "" : name}
                  disabled={anonymous}
                  onChange={(event) => setName(event.target.value)}
                />
              </div>

              <div className="mt-5">
                <div className="flex items-baseline justify-between gap-3">
                  <label htmlFor="prayer-text" className="text-sm font-semibold">
                    Doa atau permintaanmu
                  </label>
                  <span className="text-xs text-muted tabular-nums">
                    {prayer.length}/{MAX_LENGTH}
                  </span>
                </div>
                <textarea
                  id="prayer-text"
                  className="field-bare mt-3 min-h-40 font-serif text-[17px]"
                  placeholder="Tulis sesuatu yang bisa menguatkan orang lain hari ini..."
                  maxLength={MAX_LENGTH}
                  value={prayer}
                  onChange={(event) => setPrayer(event.target.value)}
                  required
                />
                {badWord && (
                  <p role="status" className="mt-2 text-xs text-clay">
                    Ada kata yang sebaiknya diganti sebelum doa dibagikan.
                  </p>
                )}
              </div>

              {error && (
                <p role="alert" className="mt-5 rounded-xl bg-subtle px-4 py-3 text-sm text-clay">
                  {error}
                </p>
              )}
            </PrayerInputCard>
          </form>

          <p className="mt-4 text-center text-xs text-muted">
            Doa kamu tampil tanpa catatan pribadi. Bebas, tanpa pendaftaran.
          </p>
        </>
      )}
    </Modal>
  );
}
