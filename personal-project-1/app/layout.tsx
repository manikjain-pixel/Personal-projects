import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Form Studio",
  description: "Manual and AI-ready form builder",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
