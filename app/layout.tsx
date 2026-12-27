import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SmartBrief AI – Intelligent Text Summarizer",
  description:
    "Create accurate, streaming AI summaries from articles, notes, and documents.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
