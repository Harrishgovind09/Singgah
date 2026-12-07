import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { RegisterOffline } from "@/components/offline";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

export const metadata: Metadata = {
  title: "SINGGAH Johor",
  description: "Discover local. Plan smart. Return on time. Mockup with made-up data.",
};

export const viewport: Viewport = { themeColor: "#10243c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="min-h-dvh font-sans antialiased">
        {children}
        <RegisterOffline />
      </body>
    </html>
  );
}
