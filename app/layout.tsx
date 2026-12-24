import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fleamart",
  description: "Find bazaars and flea markets for small sellers in Metro Manila.",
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