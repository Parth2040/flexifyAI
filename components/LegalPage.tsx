import Link from "next/link";
import Footer from "@/components/Footer";

export const LEGAL_LAST_UPDATED = "December 1, 2026";
export const SUPPORT_EMAIL = "flexifyai321@gmail.com";

/** Shared shell for Privacy, Terms and Refund pages. */
export default function LegalPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-ink text-parchment flex flex-col">
      <header className="border-b border-gold/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between">
          <Link
            href="/"
            className="font-serif text-xl font-semibold text-parchment hover:text-gold transition-colors"
          >
            flexify ai
          </Link>
          <Link href="/" className="text-sm text-mist hover:text-gold transition-colors">
            ← Home
          </Link>
        </div>
      </header>

      <main className="flex-grow max-w-3xl w-full mx-auto px-4 sm:px-6 py-12 md:py-16">
        <p className="font-mono text-xs tracking-[0.25em] uppercase text-gold mb-4">Legal</p>
        <h1 className="font-serif text-4xl md:text-5xl font-semibold mb-4">{title}</h1>
        <p className="text-sm text-mist mb-10">Last updated: {LEGAL_LAST_UPDATED}</p>
        <p className="text-mist leading-relaxed mb-10">{intro}</p>
        <div className="legal-prose">{children}</div>
        <p className="mt-12 text-sm text-mist">
          Questions? Email us at{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`} className="text-gold underline underline-offset-2">
            {SUPPORT_EMAIL}
          </a>
          .
        </p>
      </main>

      <Footer />
    </div>
  );
}
