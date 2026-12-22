"use client";

import { useCallback, useEffect, useState } from "react";

import { HeartIcon, PenIcon, RefreshIcon, ShareIcon } from "@/components/Icons";
import Modal from "@/components/Modal";
import { PrayerReadCard } from "@/components/PrayerCard";
import { jakartaDateKey } from "@/lib/daily";
import { detectPrayerTheme } from "@/lib/prayer-theme";
import { createPrayerCardImage } from "@/lib/share-card";
import type { Prayer } from "@/lib/types";

type PrayerCardModalProps = {
  open: boolean;
  onClose: () => void;
  onWrite: () => void;
};

const AMIN_KEY = "prayer-amin-counts";
const SEEN_KEY = "daily-prayer-seen";

function readSeen(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(SEEN_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

function writeSeen(ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SEEN_KEY, JSON.stringify(ids));
  } catch {
    // Abaikan penyimpanan yang tidak tersedia.
  }
}

function formatDateKey(value: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatDate(value: string): string {
  if (!value) return "";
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
  const [prayerDate, setPrayerDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [blessed, setBlessed] = useState(false);
  const [aminCounts, setAminCounts] = useState<Record<string, number>>({});
  const [sharing, setSharing] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [shareError, setShareError] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(AMIN_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (parsed && typeof parsed === "object") {
          setAminCounts(parsed as Record<string, number>);
        }
      }
    } catch {
      // Abaikan penyimpanan yang tidak tersedia.
    }
  }, []);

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
      const seen = readSeen();
      const params = new URLSearchParams({
        seen: seen.join(","),
        date: jakartaDateKey(),
      });
      const response = await fetch(`/api/prayers?${params.toString()}`, {
        cache: "no-store",
      });
      const data = (await response.json()) as {
        prayer?: Prayer;
        date?: string;
        reset?: boolean;
        error?: string;
      };

      if (!response.ok) throw new Error(data.error ?? "Gagal memuat doa.");

      const next = data.prayer ?? null;
      setPrayer(next);
      setPrayerDate(typeof data.date === "string" ? data.date : "");

      if (next) {
        writeSeen(
          data.reset === true || seen.includes(next.id)
            ? [next.id]
            : [...seen, next.id],
        );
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

  const bless = () => {
    if (!prayer || blessed) return;
    setBlessed(true);
    setAminCounts((current) => {
      const next = { ...current, [prayer.id]: (current[prayer.id] ?? 0) + 1 };
      try {
        localStorage.setItem(AMIN_KEY, JSON.stringify(next));
      } catch {
        // Abaikan penyimpanan yang tidak tersedia.
      }
      return next;
    });
  };

  const share = async () => {
    if (!prayer) return;
    setSharing(true);
    setShareError("");

    try {
      const blob = await createPrayerCardImage(prayer);
      const file = new File([blob], "doa-harian-your-prayer.png", {
        type: "image/png",
      });

      if (
        typeof navigator !== "undefined" &&
        navigator.share &&
        navigator.canShare?.({ files: [file] })
      ) {
        await navigator.share({
          title: "Your Prayer",
          text: "Sebuah doa dari Your Prayer",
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
          {prayerDate && formatDateKey(prayerDate)
            ? `Doa tanggal ${formatDateKey(prayerDate)}`
            : "Sebuah doa untuk hari ini"}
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
          <div className="card-soft paper-grain rounded-[20px] p-7">
            <div className="h-4 w-28 animate-pulse rounded-full bg-subtle" />
            <div className="mt-5 space-y-3">
              <div className="h-4 w-full animate-pulse rounded-full bg-subtle" />
              <div className="h-4 w-5/6 animate-pulse rounded-full bg-subtle" />
              <div className="h-4 w-2/3 animate-pulse rounded-full bg-subtle" />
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
          <div className="card-soft rounded-2xl p-7 text-center">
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
          <PrayerReadCard
            prayer={prayer}
            themeKey={detectPrayerTheme(prayer.prayer)}
            blessed={blessed}
            onBless={bless}
            count={aminCounts[prayer.id] ?? 0}
            meta={formatDate(prayer.createdAt)}
            deck
            className="card-enter"
            actions={
              <button
                type="button"
                onClick={() => void share()}
                disabled={sharing}
                className="btn-ghost px-4 py-2 text-xs"
              >
                <ShareIcon className="h-4 w-4" />
                {sharing ? "Menyiapkan..." : "Bagikan"}
              </button>
            }
          />
        )}
      </div>

      {prayer && !error && (
        <button
          type="button"
          onClick={() => void load()}
          className="btn-ghost mt-6 w-full px-5 py-3 text-sm"
        >
          <RefreshIcon className="h-4 w-4" />
          Lihat doa lain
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
              download="doa-harian-your-prayer.png"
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
