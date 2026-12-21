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
  themeColor: "#fffaf4",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased">
        <PWARegister />
        <InstallPrompt />
        {children}
      </body>
    </html>
  );
}
