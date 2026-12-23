"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";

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

type Direction = "left" | "right";

const AMIN_KEY = "prayer-amin-counts";
const SEEN_KEY_PREFIX = "daily-prayer-seen";
const SEEN_RETENTION_DAYS = 7;

function seenKey(date: string): string {
  return `${SEEN_KEY_PREFIX}:${date}`;
}

function readSeen(date: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(seenKey(date));
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

function writeSeen(ids: string[], date: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(seenKey(date), JSON.stringify(ids));
    pruneSeenKeys();
  } catch {
    // Abaikan penyimpanan yang tidak tersedia.
  }
}

/** Buang catatan "sudah dilihat" yang sudah terlalu lama. */
function pruneSeenKeys(): void {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - SEEN_RETENTION_DAYS);
  const cutoffKey = seenKey(jakartaDateKey(cutoff));

  for (let i = window.localStorage.length - 1; i >= 0; i -= 1) {
    const key = window.localStorage.key(i);
    if (key?.startsWith(`${SEEN_KEY_PREFIX}:`) && key < cutoffKey) {
      window.localStorage.removeItem(key);
    }
  }
}

const OUT_MS = 200;
const IN_MS = 280;
const SWIPE_THRESHOLD = 48;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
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
  const [phase, setPhase] = useState<"idle" | "out" | "in">("idle");
  const [direction, setDirection] = useState<Direction>("left");
  const phaseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSkeleton, setShowSkeleton] = useState(false);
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

  useEffect(
    () => () => {
      if (phaseTimer.current) clearTimeout(phaseTimer.current);
    },
    [],
  );

  const load = useCallback(
    async (animate = false, nextDirection: Direction = "left") => {
      if (phaseTimer.current) {
        clearTimeout(phaseTimer.current);
        phaseTimer.current = null;
      }

      setShowSkeleton(false);
      if (animate) {
        setDirection(nextDirection);
        setPhase("out");
      } else {
        setLoading(true);
      }
      setError("");
      setBlessed(false);

      try {
        const dateKey = jakartaDateKey();
        const seen = readSeen(dateKey);
        const params = new URLSearchParams({
          seen: seen.join(","),
          date: dateKey,
        });

        let settled = false;
        const request: Promise<{ response: Response } | { error: unknown }> =
          fetch(`/api/prayers?${params.toString()}`, {
            cache: "no-store",
          }).then(
            (response) => {
              settled = true;
              return { response };
            },
            (error: unknown) => {
              settled = true;
              return { error };
            },
          );

        if (animate) {
          await delay(OUT_MS);
          if (!settled) setShowSkeleton(true);
        }

        const result = await request;
        if ("error" in result) throw result.error;
        const response = result.response;

        const data = (await response.json()) as {
          prayer?: Prayer;
          date?: string;
          reset?: boolean;
          error?: string;
        };

        if (!response.ok) throw new Error(data.error ?? "Gagal memuat doa.");

        const next = data.prayer ?? null;
        setShowSkeleton(false);
        setPrayer(next);
        setPrayerDate(typeof data.date === "string" ? data.date : "");

        if (next) {
          writeSeen(
            data.reset === true || seen.includes(next.id)
              ? [next.id]
              : [...seen, next.id],
            dateKey,
          );
        }

        if (animate) {
          if (next) {
            setPhase("in");
            phaseTimer.current = setTimeout(() => {
              setPhase("idle");
              phaseTimer.current = null;
            }, IN_MS);
          } else {
            setPhase("idle");
          }
        }
      } catch (caught) {
        setShowSkeleton(false);
        setError(
          caught instanceof Error ? caught.message : "Doa belum bisa dimuat.",
        );
        if (animate) setPhase("idle");
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (open) void load();
  }, [open, load]);

  const canSwipe = !!prayer && !loading && !error && phase === "idle";

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!canSwipe) return;
    if ((event.target as HTMLElement).closest("button, a")) return;
    pointerStart.current = { x: event.clientX, y: event.clientY };
  };

  const clearPointer = () => {
    pointerStart.current = null;
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start || !canSwipe) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < SWIPE_THRESHOLD) return;
    if (Math.abs(dx) <= Math.abs(dy) * 1.2) return;

    void load(true, dx < 0 ? "left" : "right");
  };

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
        {loading || showSkeleton ? (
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
          <div
            className={`deck-stage ${
              phase === "out"
                ? `deck-swap-out-${direction}`
                : phase === "in"
                  ? `deck-swap-in-${direction}`
                  : ""
            }`}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={clearPointer}
            onPointerLeave={clearPointer}
          >
            <span aria-hidden="true" className="deck-back deck-back-two" />
            <span aria-hidden="true" className="deck-back deck-back-one" />
            <PrayerReadCard
              prayer={prayer}
              themeKey={detectPrayerTheme(prayer.prayer)}
              blessed={blessed}
              onBless={bless}
              count={aminCounts[prayer.id] ?? 0}
              meta={formatDate(prayer.createdAt)}
              className="deck-face"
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
          </div>
        )}
      </div>

      {prayer && !error && (
        <button
          type="button"
          onClick={() => void load(true, "left")}
          disabled={loading || phase !== "idle"}
          className="btn-ghost mt-6 w-full px-5 py-3 text-sm"
        >
          <RefreshIcon className="h-4 w-4" />
          Lihat doa lain
        </button>
      )}

      {prayer && !error && (
        <p className="mt-3 text-center text-[11px] text-muted">
          Geser kartu ke kiri atau kanan untuk doa lain.
        </p>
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
            Simpan gambar ini, lalu bagikan ke Instagram Reels, Story, atau WhatsApp.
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
