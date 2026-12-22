import type { Metadata, Viewport } from "next";
import { Lora, Plus_Jakarta_Sans } from "next/font/google";

import InstallPrompt from "@/components/InstallPrompt";
import PWARegister from "@/components/PWARegister";

import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  applicationName: "Your Prayer",
  title: "Your Prayer — Satu doa kecil, beban jadi lebih ringan",
  description:
    "Lihat doa yang dititipkan orang lain, titipkan doamu, dan temukan kata penguat serta firman harian. Sederhana dan terbuka untuk siapa pun yang butuh kekuatan hari ini.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Your Prayer",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/favicon.png", sizes: "64x64", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icon-192.png",
  },
  openGraph: {
    title: "Your Prayer",
    description: "Satu doa kecil, beban jadi lebih ringan.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#F8F4F2",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Dijalankan sebelum paint agar tidak ada kedip saat mode gelap aktif.
const themeInit = `(function(){var r=document.documentElement,t=null;try{t=localStorage.getItem('prayer-theme')}catch(e){}if(t!=='light'&&t!=='dark'){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}r.dataset.theme=t;r.style.colorScheme=t;var m=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++){m[i].setAttribute('content',t==='dark'?'#160E10':'#F8F4F2')}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="id"
      className={`${jakarta.variable} ${lora.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body className="min-h-screen antialiased">
        <PWARegister />
        <InstallPrompt />
        {children}
      </body>
    </html>
  );
}
