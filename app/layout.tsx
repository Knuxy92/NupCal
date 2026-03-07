import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// ใช้ฟอนต์ Inter จาก Google Fonts
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// ดึงค่าจาก .env สำหรับ metadata (server component ใช้ process.env ไ้ด้ตรง)
export const metadata: Metadata = {
  title: `${process.env.NEXT_PUBLIC_APP_NAME || "NupCal"} — นับแคลอรี่ด้วยการถ่ายรูป`,
  description:
    process.env.NEXT_PUBLIC_APP_DESCRIPTION ||
    "แอปนับแคลอรี่อาหารจากรูปถ่าย รองรับทั้ง Mobile และ PC",
};

// viewport สำหรับ PWA-like experience
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#0a0a0f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className="dark">
      <body className={`${inter.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
