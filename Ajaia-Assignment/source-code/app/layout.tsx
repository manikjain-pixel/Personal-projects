import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Draftly — Collaborative Docs",
  description: "A lightweight shared document editor built for the Ajaia product engineering assessment.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
