import Landing from "@/components/Landing";
import { pickDaily } from "@/lib/daily";
import { quotes } from "@/lib/quotes";
import { verses } from "@/lib/verses";

export const dynamic = "force-dynamic";

export default function Home() {
  const today = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return <Landing verse={pickDaily(verses)} quote={pickDaily(quotes)} today={today} />;
}
