import type { Metadata } from "next";
import { JetBrains_Mono, VT323 } from "next/font/google";
import { SignalBackground } from "@/components/signal-background";
import { SignatureFooter } from "@/components/signature-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const vt323 = VT323({
  variable: "--font-vt323",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Simone Cerri · Full Stack Developer",
  description:
    "Portfolio of Simone Cerri, full stack developer: PHP/Laravel, Vue, React, integrations and data.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jetbrainsMono.variable} ${vt323.variable} h-full antialiased`}>
      <body id="top" className="flex min-h-full flex-col">
        <SignalBackground />
        <SiteHeader />
        {children}
        <SignatureFooter />
        <div aria-hidden className="crt-overlay" />
      </body>
    </html>
  );
}
