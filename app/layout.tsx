import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OSn't — STONKZ.EXE",
  description: "A very real computer. A very fake stock market.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
