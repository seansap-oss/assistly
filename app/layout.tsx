import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Assistly",
  description: "Your Personal AI Information OS — all your world in one intelligent dashboard.",
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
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
