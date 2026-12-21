"use client";

import { MoonIcon, SunIcon } from "@/components/Icons";

const STORAGE_KEY = "prayer-theme";

export default function ThemeToggle() {
  const toggle = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";

    root.dataset.theme = next;
    root.style.colorScheme = next;

    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Preferensi tetap berlaku selama halaman dibuka.
    }

    document
      .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
      .forEach((meta) => {
        meta.setAttribute("content", next === "dark" ? "#160E10" : "#F8F4F2");
      });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Ganti tema terang atau gelap"
      title="Ganti tema terang atau gelap"
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-card text-muted transition-colors duration-300 hover:bg-subtle hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <SunIcon className="theme-icon-sun h-5 w-5" />
      <MoonIcon className="theme-icon-moon h-5 w-5" />
    </button>
  );
}
