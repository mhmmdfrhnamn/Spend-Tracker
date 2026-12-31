import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { THEME_STORAGE_KEY } from "@/lib/constants";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SakuKu — Catatan Pengeluaran Pribadi",
  description:
    "Catat pengeluaran harian pribadi dengan tenang, pantau ringkasan harian & bulanan, dan ekspor laporan ke Excel.",
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('${THEME_STORAGE_KEY}');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var isDark = stored === 'dark' || (!stored && prefersDark);
    document.documentElement.classList.toggle('dark', isDark);
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="relative min-h-full bg-[#faf6ee] text-[#161918] transition-colors duration-500 dark:bg-[#080b0a] dark:text-[#f2f1ec]">
        {/* Ambient radial watercolor glows ala Junê */}
        <div
          aria-hidden="true"
          className="ambient-stage pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute -top-32 -left-24 h-[28rem] w-[28rem] rounded-full bg-[#137a6d]/[0.07] blur-3xl dark:bg-[#4fd1c5]/[0.09]" />
          <div className="absolute top-1/3 -right-24 h-[26rem] w-[26rem] rounded-full bg-[#8b7cf6]/[0.06] blur-3xl dark:bg-[#8b7cf6]/[0.08]" />
          <div className="absolute -bottom-32 left-1/3 h-[24rem] w-[24rem] rounded-full bg-[#f59e0b]/[0.05] blur-3xl dark:bg-[#f59e0b]/[0.05]" />
        </div>
        {children}
      </body>
    </html>
  );
}
