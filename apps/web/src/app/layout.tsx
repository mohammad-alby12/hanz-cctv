import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hanz CCTV",
  description: "Real-time global public camera network & weather intelligence",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="relative min-h-screen">{children}</body>
    </html>
  );
}
