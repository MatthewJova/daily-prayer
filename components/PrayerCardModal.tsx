"use client";

import { useCallback, useEffect, useState } from "react";

import Modal from "@/components/Modal";
import {
  CheckIcon,
  HeartIcon,
  PenIcon,
  QuoteIcon,
  RefreshIcon,
  ShareIcon,
} from "@/components/Icons";
import { createPrayerCardImage } from "@/lib/share-card";
import type { Prayer } from "@/lib/types";

type PrayerCardModalProps = {
  open: boolean;
  onClose: () => void;
  onWrite: () => void;
};

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function PrayerCardModal({
  open,
  onClose,
  onWrite,
}: PrayerCardModalProps) {
  const [prayer, setPrayer] = useState<Prayer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [blessed, setBlessed] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [shareError, setShareError] = useState("");

  useEffect(
    () => () => {
      if (shareUrl) URL.revokeObjectURL(shareUrl);
    },
    [shareUrl],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    setBlessed(false);

    try {
      const lastId =
        typeof window === "undefined"
          ? ""
          : window.sessionStorage.getItem("daily-prayer-last") ?? "";
      const response = await fetch(
        `/api/prayers?exclude=${encodeURIComponent(lastId)}`,
        { cache: "no-store" },
      );
      const data = (await response.json()) as { prayer?: Prayer; error?: string };

      if (!response.ok) throw new Error(data.error ?? "Gagal memuat doa.");

      setPrayer(data.prayer ?? null);
      if (data.prayer && typeof window !== "undefined") {
        window.sessionStorage.setItem("daily-prayer-last", data.prayer.id);
      }
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Doa belum bisa dimuat.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) void load();
  }, [open, load]);

  const share = async () => {
    if (!prayer) return;
    setSharing(true);
    setShareError("");

    try {
      const blob = await createPrayerCardImage(prayer);
      const file = new File([blob], "doa-harian-daily-prayer.png", {
        type: "image/png",
      });

      if (
        typeof navigator !== "undefined" &&
        navigator.share &&
        navigator.canShare?.({ files: [file] })
      ) {
        await navigator.share({
          title: "Daily Prayer",
          text: "Sebuah doa dari Daily Prayer",
          files: [file],
        });
      } else {
        setShareUrl(URL.createObjectURL(blob));
      }
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === "AbortError") return;
      setShareError("Kartu belum bisa dibagikan. Coba lagi, ya.");
    } finally {
      setSharing(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Doa dari orang lain">
      <div className="pr-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
          Sebuah doa untuk hari ini
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Luangkan sebentar untuk mereka.
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Seseorang membagikan doanya. Baca pelan-pelan, lalu panjatkan doa untuknya.
        </p>
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="rounded-2xl border border-line bg-subtle p-7">
            <div className="h-4 w-28 animate-pulse rounded-full bg-card" />
            <div className="mt-5 space-y-3">
              <div className="h-4 w-full animate-pulse rounded-full bg-card" />
              <div className="h-4 w-5/6 animate-pulse rounded-full bg-card" />
              <div className="h-4 w-2/3 animate-pulse rounded-full bg-card" />
            </div>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-line bg-subtle p-6 text-center">
            <p className="text-sm text-primary">{error}</p>
            <button
              type="button"
              onClick={() => void load()}
              className="btn-ghost mt-4 px-5 py-2.5 text-sm"
            >
              <RefreshIcon className="h-4 w-4" />
              Coba lagi
            </button>
          </div>
        ) : !prayer ? (
          <div className="rounded-2xl border border-line bg-card p-7 text-center">
            <HeartIcon className="mx-auto h-9 w-9 text-accent" />
            <p className="mt-4 font-semibold">Belum ada doa yang dibagikan.</p>
            <p className="mt-2 text-sm text-muted">
              Jadilah orang pertama yang menitipkan doa di tempat ini.
            </p>
            <button
              type="button"
              onClick={onWrite}
              className="btn-primary mt-5 px-6 py-3 text-sm"
            >
              <PenIcon className="h-4 w-4" />
              Tulis doa saya
            </button>
          </div>
        ) : (
          <article className="relative rounded-2xl border border-line bg-gradient-to-br from-card to-subtle p-7 shadow-sm">
            <QuoteIcon className="h-8 w-8 text-accent opacity-45" />
            <p className="mt-4 whitespace-pre-line font-serif text-xl leading-relaxed text-primary">
              {prayer.prayer}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <span className="inline-flex items-center gap-2 rounded-full bg-subtle px-3 py-1.5 text-sm font-medium text-clay">
                <HeartIcon className="h-4 w-4" />
                {prayer.name}
              </span>
              {prayer.createdAt && (
                <span className="text-xs text-muted">
                  {formatDate(prayer.createdAt)}
                </span>
              )}
            </div>
          </article>
        )}
      </div>

      {prayer && !error && (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => void load()}
            className="btn-ghost flex-1 px-5 py-3 text-sm"
          >
            <RefreshIcon className="h-4 w-4" />
            Lihat doa lain
          </button>
          <button
            type="button"
            onClick={() => setBlessed(true)}
            disabled={blessed}
            className="btn-primary flex-1 px-5 py-3 text-sm"
          >
            {blessed ? (
              <>
                <CheckIcon className="h-4 w-4" />
                Terima kasih sudah mendoakan
              </>
            ) : (
              <>
                <HeartIcon className="h-4 w-4" />
                Saya sudah mendoakan
              </>
            )}
          </button>
        </div>
      )}

      {prayer && !error && (
        <button
          type="button"
          onClick={() => void share()}
          disabled={sharing}
          className="btn-ghost mt-3 w-full px-5 py-3 text-sm"
        >
          <ShareIcon className="h-4 w-4" />
          {sharing ? "Menyiapkan kartu..." : "Bagikan kartu doa"}
        </button>
      )}

      {blessed && (
        <p className="mt-4 text-center text-sm text-muted">
          Doa yang kamu panjatkan berarti, meski tidak terlihat.
        </p>
      )}

      {shareError && (
        <p role="alert" className="mt-4 text-center text-xs text-clay">
          {shareError}
        </p>
      )}

      {shareUrl && (
        <div className="mt-5 rounded-2xl border border-line bg-subtle p-4 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={shareUrl}
            alt="Pratinjau kartu doa"
            className="mx-auto max-h-80 rounded-xl border border-line"
          />
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Simpan gambar ini, lalu bagikan ke Instagram Story atau WhatsApp.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <a
              href={shareUrl}
              download="doa-harian-daily-prayer.png"
              className="btn-primary flex-1 px-5 py-3 text-sm"
            >
              Simpan gambar
            </a>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(
                  `${prayer?.prayer ?? ""}\n— ${prayer?.name ?? ""}`,
                );
              }}
              className="btn-ghost flex-1 px-5 py-3 text-sm"
            >
              Salin teks doa
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
