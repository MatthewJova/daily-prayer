import { NextResponse } from "next/server";

import {
  fetchRandomPrayer,
  isAppScriptConfigured,
  submitPrayer,
} from "@/lib/apps-script";
import { isRateLimited } from "@/lib/rate-limit";
import { validatePrayerInput } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const seen = (params.get("seen") ?? "")
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);
    const date = params.get("date") ?? "";
    const result = await fetchRandomPrayer(seen, date);

    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Gagal membaca doa:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { prayer: null, error: "Doa belum bisa dimuat. Coba lagi sebentar." },
      { status: 503 },
    );
  }
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Terlalu banyak doa dikirim. Tunggu beberapa menit, ya." },
      { status: 429 },
    );
  }

  if (!isAppScriptConfigured()) {
    return NextResponse.json(
      { error: "Sistem doa belum siap. Coba lagi nanti, ya." },
      { status: 503 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Data doa tidak terbaca. Coba lagi, ya." },
      { status: 400 },
    );
  }

  const body = (payload ?? {}) as Record<string, unknown>;
  const result = validatePrayerInput(body, body.honeypot);

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  if (result.ignored) {
    return NextResponse.json({ ok: true });
  }

  try {
    await submitPrayer(result.value);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("Gagal menyimpan doa:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: "Doa belum tersimpan. Coba kirim lagi, ya." },
      { status: 500 },
    );
  }
}
