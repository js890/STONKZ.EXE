import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "STONKZ.EXE",
  description: "A small investment simulation inside OSn’t.",
  icons: {
    icon: "/icon.png",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
