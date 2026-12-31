import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import Link from "next/link";
import { isDemo } from "@/lib/events/demo";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin", "latin-ext"], variable: "--font-archivo" });

export const metadata: Metadata = {
  title: { default: "Fleamart", template: "%s | Fleamart" },
  description: "Find bazaars and flea markets for small sellers in Metro Manila.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>
        {isDemo() && <p className="demo-bar small">Demo with made-up bazaars. Nothing here is real.</p>}
        <header className="site-header">
          <div className="wrap">
            <Link href="/" className="logo">Fleamart</Link>
            <nav aria-label="Main">
              <Link href="/events">All bazaars</Link>
              <Link href="/saved">Saved</Link>
              <Link href="/list-your-event">List your event</Link>
            </nav>
          </div>
        </header>
        <main className="wrap page">{children}</main>
        <footer className="site-footer">
          <p className="wrap soft small">Applications happen on each organizer&apos;s own form.</p>
        </footer>
      </body>
    </html>
  );
}
