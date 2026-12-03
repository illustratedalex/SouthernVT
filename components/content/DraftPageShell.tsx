import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export function DraftPageShell({
  eyebrow,
  title,
  lede,
  showDraftNotice = true,
  children,
}: {
  eyebrow: string;
  title: string;
  lede?: string;
  showDraftNotice?: boolean;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-(--color-cream) text-(--color-slate)">
      <Navbar />
      <section className="border-b border-(--color-pine)/20 bg-gradient-to-br from-[#12241d] via-[#1f3b2f] to-[#405d4c] text-(--color-cream)">
        <div className="mx-auto max-w-5xl px-6 py-14 sm:px-8 lg:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-(--color-maple-gold)">{eyebrow}</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-5xl">{title}</h1>
          {lede ? <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-200">{lede}</p> : null}
          {showDraftNotice ? (
            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-200/90">
              Draft editorial page. Linked business listings stay basic, unclaimed, and unverified.
            </p>
          ) : null}
        </div>
      </section>
      <section className="mx-auto max-w-5xl space-y-8 px-6 py-10 sm:px-8 lg:px-10">{children}</section>
      <Footer />
    </main>
  );
}
