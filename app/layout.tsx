import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, IBM_Plex_Sans_Thai } from "next/font/google";
import BottomNav from "@/components/BottomNav";
import { PendingAnalysisProvider } from "@/components/PendingAnalysisProvider";
import InputMode from "@/components/InputMode";
import "./globals.css";

const displayFont = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

const bodyFont = IBM_Plex_Sans_Thai({
  variable: "--font-plex-thai",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: `${process.env.NEXT_PUBLIC_APP_NAME || "NupCal"} — นับแคลอรี่ด้วยการถ่ายรูป`,
  description:
    process.env.NEXT_PUBLIC_APP_DESCRIPTION ||
    "แอปนับแคลอรี่อาหารจากรูปถ่าย รองรับทั้ง Mobile และ PC",
  applicationName: "NupCal",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/icon-192.png",
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "NupCal",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#F4EDE1",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body className="antialiased">
        <PendingAnalysisProvider>
          <InputMode />
          {children}
          <BottomNav />
        </PendingAnalysisProvider>
      </body>
    </html>
  );
}
