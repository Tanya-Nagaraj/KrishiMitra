import type { Metadata, Viewport } from "next";
import "./globals.css";
import { GlobalProviders } from "@/components/GlobalProviders";

export const metadata: Metadata = {
  title: "KrishiMitra 360 — Smart Farmer Platform",
  description:
    "Multilingual Smart Agriculture & Farmer Empowerment Platform for Indian smallholder farmers.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#1B5E20",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#F8F9FA] text-gray-900 font-sans">
        <GlobalProviders>{children}</GlobalProviders>
      </body>
    </html>
  );
}
