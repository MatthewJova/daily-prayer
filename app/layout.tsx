import type { Metadata, Viewport } from "next";

import InstallPrompt from "@/components/InstallPrompt";
import PWARegister from "@/components/PWARegister";

import "./globals.css";

export const metadata: Metadata = {
  applicationName: "Daily Prayer",
  title: "Daily Prayer — Satu doa kecil, beban jadi lebih ringan",
  description:
    "Lihat doa yang dititipkan orang lain, titipkan doamu, dan temukan kata penguat serta firman harian. Sederhana dan terbuka untuk siapa pun yang butuh kekuatan hari ini.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Daily Prayer",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icon-192.png",
  },
  openGraph: {
    title: "Daily Prayer",
    description: "Satu doa kecil, beban jadi lebih ringan.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#F7F3EC",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Dijalankan sebelum paint agar tidak ada kedip putih saat mode malam aktif.
const themeInit = `(function(){var r=document.documentElement,t=null;try{t=localStorage.getItem('prayer-theme')}catch(e){}if(t!=='light'&&t!=='dark'){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}r.dataset.theme=t;r.style.colorScheme=t;var m=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++){m[i].setAttribute('content',t==='dark'?'#161514':'#F7F3EC')}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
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
