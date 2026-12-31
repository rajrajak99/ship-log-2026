import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "2026: The Ship Log — Raja Rajak (@rajrajak99)",
  description:
    "Verified 2026 engineering archive for the DEV New Year Challenge: Kavach AI holdout benchmarks, CareBounty ONNX triage, Google PLE harness v10, honest GTM truths, live Gemini Q&A, and Solana Devnet Memo verification.",
  openGraph: {
    title: "2026: The Ship Log — Raja Rajak",
    description:
      "0 Paid Users on Dec 31, 2026 — Proof built, distribution next. Grounded in canonical metrics, Gemini Q&A, and Solana Devnet Memo verification.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full font-sans text-[#F1F5F9] selection:bg-sky-500/30 selection:text-sky-100">
        {children}
      </body>
    </html>
  );
}
