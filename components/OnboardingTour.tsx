"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import {
  ArrowIcon,
  EyeIcon,
  HeartIcon,
  PenIcon,
  QuoteIcon,
  SparkleIcon,
} from "@/components/Icons";

const TOUR_KEY = "your-prayer-tour";
const CARD_WIDTH = 340;
const CARD_HEIGHT = 196;

type Step = {
  target: string;
  title: string;
  description: string;
  icon: ReactNode;
};

const STEPS: Step[] = [
  {
    target: "verse",
    title: "Firman hari ini",
    description:
      "Ayat Alkitab yang dipilih khusus untuk hari ini. Baca pelan-pelan dan ambil yang kamu butuhkan.",
    icon: <SparkleIcon className="h-5 w-5" />,
  },
  {
    target: "quote",
    title: "Kata penguat hari ini",
    description:
      "Kalimat singkat yang berbeda setiap hari. Ambil yang kamu butuhkan hari ini.",
    icon: <QuoteIcon className="h-5 w-5" />,
  },
  {
    target: "see-prayers",
    title: "Lihat doa orang lain",
    description:
      "Buka tumpukan doa yang dititipkan orang lain. Geser kartunya atau klik 'Lihat doa lain' untuk doa berikutnya.",
    icon: <EyeIcon className="h-5 w-5" />,
  },
  {
    target: "write-prayer",
    title: "Titipkan doa",
    description:
      "Tulis doamu untuk orang lain. Nama boleh anonymous, jadi kamu bisa berbagi dengan tenang.",
    icon: <PenIcon className="h-5 w-5" />,
  },
  {
    target: "donate",
    title: "Dukung doa ini",
    description:
      "Kalau satu doa pernah menguatkanmu, bantuanmu membantu doa itu sampai ke orang lain. Tidak ada kewajiban apa pun.",
    icon: <HeartIcon className="h-5 w-5" />,
  },
];

type Rect = { top: number; left: number; width: number; height: number };

type OnboardingTourProps = {
  enabled: boolean;
  replayToken: number;
};

export default function OnboardingTour({
  enabled,
  replayToken,
}: OnboardingTourProps) {
  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [narrow, setNarrow] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const lastReplay = useRef(replayToken);

  const finish = useCallback(() => {
    try {
      localStorage.setItem(TOUR_KEY, "done");
    } catch {
      // Abaikan penyimpanan yang tidak tersedia.
    }
    setActive(false);
    setRect(null);
  }, []);

  useEffect(() => {
    try {
      if (localStorage.getItem(TOUR_KEY) !== "done") setActive(true);
    } catch {
      setActive(true);
    }
  }, []);

  useEffect(() => {
    if (replayToken === lastReplay.current) return;
    lastReplay.current = replayToken;
    setIndex(0);
    setActive(true);
  }, [replayToken]);

  useEffect(() => {
    if (!enabled && active) setActive(false);
  }, [enabled, active]);

  useEffect(() => {
    const update = () => setNarrow(window.innerWidth < 640);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (!active) return;

    const element = document.querySelector<HTMLElement>(
      `[data-tour="${STEPS[index].target}"]`,
    );
    if (!element) {
      setRect(null);
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "center",
    });

    const measure = () => {
      const box = element.getBoundingClientRect();
      setRect({
        top: box.top,
        left: box.left,
        width: box.width,
        height: box.height,
      });
    };

    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    const timer = setTimeout(measure, reduced ? 0 : 420);

    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
      clearTimeout(timer);
    };
  }, [active, index]);

  useEffect(() => {
    if (active) nextRef.current?.focus();
  }, [active, index]);

  useEffect(() => {
    if (!active) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        finish();
        return;
      }
      if (event.key !== "Tab") return;

      const buttons = Array.from(
        cardRef.current?.querySelectorAll<HTMLElement>("button") ?? [],
      );
      if (buttons.length === 0) return;

      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [active, finish]);

  if (!active) return null;

  const step = STEPS[index];
  const spotlightStyle: CSSProperties | undefined = rect
    ? {
        top: rect.top - 6,
        left: rect.left - 6,
        width: rect.width + 12,
        height: rect.height + 12,
      }
    : undefined;

  const rectBottom = rect ? rect.top + rect.height : 0;

  const cardStyle: CSSProperties = !rect
    ? { left: "50%", top: "50%", transform: "translate(-50%, -50%)" }
    : narrow
      ? { left: 16, right: 16, bottom: 16 }
      : {
          left: Math.max(
            16,
            Math.min(rect.left, window.innerWidth - CARD_WIDTH - 16),
          ),
          top:
            rectBottom + CARD_HEIGHT + 16 > window.innerHeight
              ? Math.max(16, rect.top - CARD_HEIGHT - 16)
              : rectBottom + 16,
        };

  const goNext = () => {
    if (index === STEPS.length - 1) {
      finish();
      return;
    }
    setIndex((current) => current + 1);
  };

  return (
    <div className="fixed inset-0 z-40">
      {spotlightStyle && (
        <div
          aria-hidden="true"
          className="tour-spotlight absolute z-[1]"
          style={spotlightStyle}
        />
      )}

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        className="tour-card card-soft paper-grain absolute z-[2] w-[min(340px,calc(100vw-32px))] rounded-[20px] p-5 shadow-2xl"
        style={cardStyle}
      >
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            {step.icon}
          </span>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
            Panduan · {index + 1} dari {STEPS.length}
          </p>
        </div>

        <h2 id="tour-title" className="mt-4 text-lg font-semibold tracking-tight">
          {step.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {step.description}
        </p>

        <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
          {STEPS.map((item, position) => (
            <span
              key={item.target}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                position === index ? "w-5 bg-accent" : "w-1.5 bg-subtle"
              }`}
            />
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={finish}
            className="btn-ghost px-4 py-2 text-xs"
          >
            Lewati
          </button>
          <button
            ref={nextRef}
            type="button"
            onClick={goNext}
            className="btn-primary px-5 py-2.5 text-xs"
          >
            {index === STEPS.length - 1 ? "Selesai" : "Selanjutnya"}
            <ArrowIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
