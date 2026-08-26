import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "iCitizen — 2025 Civics Test Practice",
  description:
    "Study for the 2025 USCIS naturalization civics test (128 questions) with rotating multiple-choice quizzes and typed answers graded like the oral test.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link href="/" className="brand">
            🗽 iCitizen
          </Link>
          <nav>
            <Link href="/quiz">Multiple choice</Link>
            <Link href="/quiz/typed">Typed answers</Link>
            <Link href="/progress">Progress</Link>
            <Link href="/settings">Settings</Link>
          </nav>
        </header>
        <main className="container">{children}</main>
        <footer className="site-footer">
          <p>
            Unofficial study aid for the 2025 USCIS civics test (applications
            filed on or after Oct 20, 2025). Always confirm current answers at{" "}
            <a
              href="https://www.uscis.gov/citizenship/testupdates"
              target="_blank"
              rel="noreferrer"
            >
              uscis.gov/citizenship/testupdates
            </a>
            .
          </p>
        </footer>
      </body>
    </html>
  );
}
