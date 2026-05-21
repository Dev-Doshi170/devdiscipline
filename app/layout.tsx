import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";

import { AppShell } from "@/components/AppShell";
import { UIModeProvider } from "@/context/UIModeContext";

import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/nunito/400.css";
import "@fontsource/nunito/700.css";
import "@fontsource/pacifico/400.css";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DevDiscipline Habit Tracker",
  description: "Track habits, streaks, points, and completion progress.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} mode-dev h-full antialiased`}
      suppressHydrationWarning
    >
      <Script id="ui-mode-bootstrap" strategy="beforeInteractive">
        {`(function(){try{var mode=localStorage.getItem('ui_mode')==='mauli'?'mauli':'dev';var root=document.documentElement;root.classList.remove('mode-dev','mode-mauli','mauli-night');root.classList.add('mode-'+mode);}catch(error){var root=document.documentElement;root.classList.remove('mode-dev','mode-mauli','mauli-night');root.classList.add('mode-dev');}})();`}
      </Script>
      <body className="min-h-full">
        <UIModeProvider>
          <AppShell>{children}</AppShell>
        </UIModeProvider>
      </body>
    </html>
  );
}
