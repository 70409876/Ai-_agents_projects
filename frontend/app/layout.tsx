import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DataLens - AI Analytics Platform",
  description: "Chat-based data analytics and visualization platform",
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
