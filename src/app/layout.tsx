import type { Metadata } from "next";
import { Inter, Montserrat } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/config";

const body = Inter({ subsets: ["latin"], variable: "--font-body" });
const display = Montserrat({ subsets: ["latin"], weight: ["600", "700", "800", "900"], style: ["normal", "italic"], variable: "--font-display" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "SUBQYU Research | Research Peptides & Lab Supplies", template: "%s | SUBQYU Research" },
  description: "Premium research peptides, compounds and laboratory essentials with third-party testing and batch-specific certificates of analysis. For research use only.",
  openGraph: { siteName: "SUBQYU Research", type: "website", images: ["/images/og-image.jpg"] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
