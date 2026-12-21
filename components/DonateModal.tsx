"use client";

import { useEffect, useRef, useState } from "react";

import { CheckIcon, HeartIcon } from "@/components/Icons";
import Modal from "@/components/Modal";

type DonateModalProps = {
  open: boolean;
  onClose: () => void;
};

const ACCOUNT_NUMBER = "0092178780";

export default function DonateModal({ open, onClose }: DonateModalProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ACCOUNT_NUMBER);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Help us to keep help others">
      <div className="px-1 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-accent">
          <HeartIcon className="h-7 w-7" />
        </span>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
          Help us to keep help others
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Feel free to donate.
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">
          Tempat ini sengaja dibuat sederhana dan terbuka. Jika doa di sini
          pernah menguatkanmu, bantuanmu menjaga pintunya tetap terbuka untuk
          orang lain.
        </p>

        <div className="card-soft paper-grain mt-6 rounded-[20px] p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Rekening donasi
          </p>
          <p className="mt-3 font-sans text-2xl font-semibold tabular-nums tracking-[0.08em] text-primary sm:text-3xl">
            BCA · {ACCOUNT_NUMBER}
          </p>
          <button
            type="button"
            onClick={() => void copy()}
            className={`btn-ghost mt-5 px-6 py-3 text-sm ${copied ? "border-accent bg-accent-soft" : ""}`}
          >
            {copied ? (
              <>
                <CheckIcon className="h-4 w-4 text-accent" />
                <span role="status">Nomor tersalin</span>
              </>
            ) : (
              "Salin nomor rekening"
            )}
          </button>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-muted">
          Transfer melalui bank atau dompet digital apa pun ke rekening BCA di
          atas. Terima kasih, apa pun bentuk bantuanmu.
        </p>
      </div>
    </Modal>
  );
}
