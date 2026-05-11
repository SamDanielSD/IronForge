import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IRONFORGE GYM — Erode, Tamil Nadu",
  description:
    "Tamil Nadu's most serious training ground. IronForge Gym in Erode — expert coaches, elite equipment, real results. First week free.",
  keywords: ["gym erode", "fitness erode", "ironforge gym", "tamil nadu gym", "powerlifting erode"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow+Condensed:wght@300;400;600;700&family=Barlow:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
